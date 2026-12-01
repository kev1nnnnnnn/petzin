
import type { HttpContext } from '@adonisjs/core/http'

import OwnersService from '#services/owner_service'
import {
  createOwnerValidator,
  updateOwnerValidator,
} from '#validators/owner'

export default class OwnersController {
  private ownersService = new OwnersService()

  async index({ request, response }: HttpContext) {
    const page = Math.max(
      1,
      Math.floor(Number(request.input('page', 1)) || 1)
    )

    const limit = Math.min(
      100,
      Math.max(
        1,
        Math.floor(Number(request.input('limit', 10)) || 10)
      )
    )

    const owners = await this.ownersService.index(page, limit)

    return response.ok(owners)
  }

  async show({ params, response }: HttpContext) {
    const owner = await this.ownersService.show(Number(params.id))

    return response.ok({
      data: owner,
    })
  }

  async store({ request, response }: HttpContext) {
    const payload = await request.validateUsing(createOwnerValidator)

    const owner = await this.ownersService.store(payload)

    return response.created({
      message: 'Proprietário cadastrado com sucesso.',
      data: owner,
    })
  }

  async update({ params, request, response }: HttpContext) {
    const payload = await request.validateUsing(updateOwnerValidator)

    const owner = await this.ownersService.update(
      Number(params.id),
      payload,
    )

    return response.ok({
      message: 'Proprietário atualizado com sucesso.',
      data: owner,
    })
  }

  async destroy({ params, response }: HttpContext) {
    const result = await this.ownersService.destroy(Number(params.id))

    return response.ok(result)
  }
}
