
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'

import Kennel from '#models/kennel'

interface CreateKennelData {
  number: string
}

interface UpdateKennelData {
  number?: string
  isActive?: boolean
}

export default class KennelsService {
  private readonly MAX_KENNELS = 15

  async index(page = 1, limit = 10) {
    return Kennel.query()
      .preload('reservationPets')
      .orderByRaw('CAST(number AS UNSIGNED) ASC')
      .paginate(page, limit)
  }

  async show(id: number) {
    return Kennel.query()
      .where('id', id)
      .preload('reservationPets', (query) => {
        query.preload('reservation').preload('pet')
      })
      .firstOrFail()
  }

  async store(data: CreateKennelData) {
    return db.transaction(async (trx) => {
      // Bloqueia os canis cadastrados durante a verificação do limite.
      await Kennel.query({ client: trx })
        .orderBy('id', 'asc')
        .forUpdate()

      const totalKennels = await Kennel.query({ client: trx })
        .count('* as total')

      if (Number(totalKennels[0].$extras.total) >= this.MAX_KENNELS) {
        throw new Exception(
          'O hotel já possui o limite de 15 canis cadastrados.',
          { status: 409 }
        )
      }

      const existingKennel = await Kennel.query({ client: trx })
        .where('number', data.number)
        .first()

      if (existingKennel) {
        throw new Exception(
          'Já existe um canil com essa identificação.',
          { status: 409 }
        )
      }

      return Kennel.create(
        {
          number: data.number,
          isActive: true,
        },
        { client: trx }
      )
    })
  }

  async update(id: number, data: UpdateKennelData) {
    return db.transaction(async (trx) => {
      // Bloqueia o canil para evitar alterações simultâneas durante a atualização.
      const kennel = await Kennel.query({ client: trx })
        .where('id', id)
        .forUpdate()
        .first()

      if (!kennel) {
        throw new Exception('Canil não encontrado.', {
          status: 404,
        })
      }

      if (data.isActive === false && kennel.isActive) {
        const hasActiveReservations = await kennel
          .related('reservationPets')
          .query()
          .useTransaction(trx)
          .whereHas('reservation', (query) => {
            query.whereIn('status', ['confirmed', 'checked_in'])
          })
          .first()

        if (hasActiveReservations) {
          throw new Exception(
            'Não é possível desativar um canil que possui reservas confirmadas ou em andamento.',
            { status: 409 }
          )
        }
      }

      kennel.merge(data)
      await kennel.save()

      return kennel
    })
  }

  async destroy(id: number) {
    const kennel = await Kennel.findOrFail(id)

    const hasReservations = await kennel
      .related('reservationPets')
      .query()
      .first()

    if (hasReservations) {
      throw new Exception(
        'Não é possível excluir um canil que possui histórico de reservas.',
        { status: 409 }
      )
    }

    await kennel.delete()

    return {
      message: 'Canil excluído com sucesso.',
    }
  }
}
