
import { Exception } from '@adonisjs/core/exceptions'

import Owner from '#models/owner'

interface CreateOwnerData {
  name: string
  phone: string
  email?: string | null
}

interface UpdateOwnerData {
  name?: string
  phone?: string
  email?: string | null
}

export default class OwnersService {
  async index(page = 1, limit = 10) {
    return Owner.query()
      .orderBy('name', 'asc')
      .paginate(page, limit)
  }

  async show(id: number) {
    return Owner.query()
      .where('id', id)
      .preload('pets')
      .preload('reservations')
      .firstOrFail()
  }

  // Verifica se o e-mail já está sendo utilizado por outro proprietário.
  private async checkEmailAvailability(email: string, ownerId?: number) {
    const normalizedEmail = email.trim().toLowerCase()

    const query = Owner.query().whereRaw('LOWER(email) = ?', [
      normalizedEmail,
    ])

    if (ownerId) {
      query.whereNot('id', ownerId)
    }

    const existingOwner = await query.first()

    if (existingOwner) {
      throw new Exception(
        'Este e-mail já está cadastrado para outro proprietário.',
        { status: 409 }
      )
    }

    return normalizedEmail
  }

  async store(data: CreateOwnerData) {
    const email = data.email
      ? await this.checkEmailAvailability(data.email)
      : null

    return Owner.create({
      name: data.name,
      phone: data.phone,
      email,
    })
  }

  async update(id: number, data: UpdateOwnerData) {
    const owner = await Owner.findOrFail(id)

    if (data.email) {
      data.email = await this.checkEmailAvailability(data.email, id)
    }

    owner.merge(data)
    await owner.save()

    return owner
  }

  async destroy(id: number) {
    const owner = await Owner.findOrFail(id)

    const hasReservations = await owner
      .related('reservations')
      .query()
      .first()

    if (hasReservations) {
      throw new Exception(
        'Não é possível excluir um proprietário que possui reservas.',
        { status: 409 }
      )
    }

    const hasPets = await owner.related('pets').query().first()

    if (hasPets) {
      throw new Exception(
        'Não é possível excluir um proprietário que possui animais cadastrados.',
        { status: 409 }
      )
    }

    await owner.delete()

    return { message: 'Proprietário excluído com sucesso.' }
  }
}
