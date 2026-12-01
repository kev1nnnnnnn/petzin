
import { Exception } from '@adonisjs/core/exceptions'

import Owner from '#models/owner'
import Pet from '#models/pet'

interface CreatePetData {
  ownerId: number
  name: string
  species: string
  breed?: string | null
}

interface UpdatePetData {
  name?: string
  species?: string
  breed?: string | null
}

export default class PetsService {
  async index(page = 1, limit = 10) {
    return Pet.query()
      .preload('owner')
      .orderBy('name', 'asc')
      .paginate(page, limit)
  }

  async show(id: number) {
    return Pet.query()
      .where('id', id)
      .preload('owner')
      .preload('reservationPets', (query) => {
        query.preload('reservation').preload('kennel')
      })
      .firstOrFail()
  }

  async store(data: CreatePetData) {
    await Owner.findOrFail(data.ownerId)

    return Pet.create({
      ownerId: data.ownerId,
      name: data.name,
      species: data.species,
      breed: data.breed ?? null,
    })
  }

  async update(id: number, data: UpdatePetData) {
    const pet = await Pet.findOrFail(id)

    pet.merge(data)
    await pet.save()

    return pet
  }

  async destroy(id: number) {
    const pet = await Pet.findOrFail(id)

    const hasReservations = await pet
      .related('reservationPets')
      .query()
      .first()

    if (hasReservations) {
      throw new Exception(
        'Não é possível excluir um animal que possui histórico de reservas.',
        { status: 409 }
      )
    }

    await pet.delete()

    return {
      message: 'Animal excluído com sucesso.',
    }
  }
}
