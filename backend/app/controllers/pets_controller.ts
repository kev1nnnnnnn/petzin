
import type { HttpContext } from '@adonisjs/core/http'

import PetsService from '#services/pet_service'
import {
  createPetValidator,
  updatePetValidator,
} from '#validators/pet'

export default class PetsController {
  private petsService = new PetsService()

  async index({ request, response }: HttpContext) {
    const page = Math.max(
      1,
      Math.floor(Number(request.input('page', 1)) || 1)
    )

    const limit = Math.min(
      100,
      Math.max(1, Math.floor(Number(request.input('limit', 10)) || 10))
    )

    const pets = await this.petsService.index(page, limit)

    return response.ok(pets)
  }

  async show({ params, response }: HttpContext) {
    const pet = await this.petsService.show(Number(params.id))

    return response.ok({
      data: pet,
    })
  }

  async store({ request, response }: HttpContext) {
    const payload = await request.validateUsing(createPetValidator)

    const pet = await this.petsService.store(payload)

    return response.created({
      message: 'Animal cadastrado com sucesso.',
      data: pet,
    })
  }

  async update({ params, request, response }: HttpContext) {
    const payload = await request.validateUsing(updatePetValidator)

    const pet = await this.petsService.update(
      Number(params.id),
      payload
    )

    return response.ok({
      message: 'Animal atualizado com sucesso.',
      data: pet,
    })
  }

  async destroy({ params, response }: HttpContext) {
    const result = await this.petsService.destroy(Number(params.id))

    return response.ok(result)
  }
}
