
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'



import Kennel from '#models/kennel'
import Owner from '#models/owner'
import Pet from '#models/pet'
import Reservation from '#models/reservation'
import ReservationPet from '#models/reservation_pet'

interface CreateReservationData {
  ownerId: number
  petIds: number[]
  checkIn: DateTime
  checkOut: DateTime
}

type ReservationStatus =
  | 'confirmed'
  | 'checked_in'
  | 'checked_out'
  | 'cancelled'

export default class ReservationsService {
  private readonly DAILY_RATE = 100

  async index(page = 1, limit = 10) {
    return Reservation.query()
      .preload('owner')
      .preload('reservationPets', (query) => {
        query.preload('pet').preload('kennel')
      })
      .orderBy('checkIn', 'desc')
      .paginate(page, limit)
  }

  async show(id: number) {
    return Reservation.query()
      .where('id', id)
      .preload('owner')
      .preload('reservationPets', (query) => {
        query.preload('pet').preload('kennel')
      })
      .firstOrFail()
  }

  async store(data: CreateReservationData) {
    return db.transaction(async (trx) => {
      const checkIn = data.checkIn.startOf('day')
      const checkOut = data.checkOut.startOf('day')

      if (!checkIn.isValid || !checkOut.isValid || checkOut <= checkIn) {
        throw new Exception(
          'A data de saída deve ser posterior à data de entrada.',
          { status: 422 }
        )
      }

      if (new Set(data.petIds).size !== data.petIds.length) {
        throw new Exception(
          'Não é permitido informar o mesmo animal mais de uma vez.',
          { status: 422 }
        )
      }

      const nights = checkOut.diff(checkIn, 'days').days

      if (!Number.isInteger(nights) || nights <= 0) {
        throw new Exception('O período da reserva é inválido.', {
          status: 422,
        })
      }

      const owner = await Owner.query({ client: trx })
        .where('id', data.ownerId)
        .first()

      if (!owner) {
        throw new Exception('Proprietário não encontrado.', {
          status: 404,
        })
      }

      const pets = await Pet.query({ client: trx })
        .whereIn('id', data.petIds)
        .orderBy('id', 'asc')

      if (pets.length !== data.petIds.length) {
        throw new Exception('Um ou mais animais não foram encontrados.', {
          status: 404,
        })
      }

      if (pets.some((pet) => pet.ownerId !== data.ownerId)) {
        throw new Exception(
          'Todos os animais da reserva devem pertencer ao mesmo proprietário.',
          { status: 422 }
        )
      }

      // Cães podem compartilhar um canil em duplas.
      // Outros animais recebem um canil individual.
      const dogGroups: Pet[][] = []
      const individualPets: Pet[] = []

      for (const pet of pets) {
        const species = pet.species.trim().toLowerCase()
        const isDog = ['dog', 'cachorro', 'cão', 'cao'].includes(species)

        if (!isDog) {
          individualPets.push(pet)
          continue
        }

        const lastGroup = dogGroups[dogGroups.length - 1]

        if (!lastGroup || lastGroup.length === 2) {
          dogGroups.push([pet])
        } else {
          lastGroup.push(pet)
        }
      }

      const petGroups: Pet[][] = [
        ...dogGroups,
        ...individualPets.map((pet) => [pet]),
      ]

      // Bloqueia os canis ativos durante a alocação das reservas.
      const availableKennels = await Kennel.query({ client: trx })
        .where('is_active', true)
        .orderBy('id', 'asc')
        .forUpdate()

      if (availableKennels.length === 0) {
        throw new Exception('Não existem canis ativos disponíveis.', {
          status: 409,
        })
      }

      // Busca os animais e canis ocupados no período solicitado.
      const occupiedRows = await trx
        .from('reservation_pets')
        .join(
          'reservations',
          'reservations.id',
          'reservation_pets.reservation_id',
        )
        .whereIn('reservations.status', ['confirmed', 'checked_in'])
        .where('reservations.check_in', '<', checkOut.toISODate()!)
        .where('reservations.check_out', '>', checkIn.toISODate()!)
        .select('reservation_pets.pet_id', 'reservation_pets.kennel_id')
        .forUpdate()

      // Impede que um animal tenha duas reservas no mesmo período.
      const requestedPetIds = new Set(data.petIds.map(Number))

      const hasPetConflict = occupiedRows.some((row) =>
        requestedPetIds.has(Number(row.pet_id)),
      )

      if (hasPetConflict) {
        throw new Exception(
          'Um ou mais animais já possuem uma reserva ativa nesse período.',
          { status: 409 }
        )
      }

      // Identifica os canis que já estão ocupados no período.
      const occupiedKennelIds = new Set(
        occupiedRows.map((row) => Number(row.kennel_id)),
      )

      const freeKennels = availableKennels.filter(
        (kennel) => !occupiedKennelIds.has(kennel.id),
      )

      if (freeKennels.length < petGroups.length) {
        throw new Exception(
          'Não há canis suficientes disponíveis para o período solicitado.',
          { status: 409 }
        )
      }

      const reservation = await Reservation.create(
        {
          ownerId: data.ownerId,
          checkIn,
          checkOut,
          dailyRate: this.DAILY_RATE.toFixed(2),
          totalAmount: (
            petGroups.length *
            nights *
            this.DAILY_RATE
          ).toFixed(2),
          status: 'confirmed',
        },
        { client: trx },
      )

      const reservationPets = petGroups.flatMap((group, index) =>
        group.map((pet) => ({
          reservationId: reservation.id,
          petId: pet.id,
          kennelId: freeKennels[index].id,
        })),
      )

      await ReservationPet.createMany(reservationPets, { client: trx })

      return reservation
    })
  }

  async updateStatus(id: number, status: ReservationStatus) {
    return db.transaction(async (trx) => {
      const reservation = await Reservation.query({ client: trx })
        .where('id', id)
        .forUpdate()
        .first()

      if (!reservation) {
        throw new Exception('Reserva não encontrada.', {
          status: 404,
        })
      }

      const allowedTransitions: Record<
        ReservationStatus,
        ReservationStatus[]
      > = {
        confirmed: ['checked_in', 'cancelled'],
        checked_in: ['checked_out'],
        checked_out: [],
        cancelled: [],
      }

      if (
        !allowedTransitions[reservation.status as ReservationStatus]?.includes(
          status,
        )
      ) {
        throw new Exception(
          `Não é possível alterar o status de ${reservation.status} para ${status}.`,
          { status: 422 }
        )
      }

      reservation.status = status
      await reservation.save()

      return reservation
    })
  }
}
