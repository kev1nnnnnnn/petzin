
import type { HttpContext } from '@adonisjs/core/http'

import KennelsService from '#services/kennel_service'
import {
  createKennelValidator,
  updateKennelValidator,
} from '#validators/kennel'

export default class KennelsController {
  private kennelsService = new KennelsService()

  async index({ request, response }: HttpContext) {
    const pageParam = Number(request.input('page', 1))
    const limitParam = Number(request.input('limit', 10))

    const page =
      Number.isFinite(pageParam) && pageParam > 0
        ? Math.floor(pageParam)
        : 1

    const limit =
      Number.isFinite(limitParam) && limitParam > 0
        ? Math.min(Math.floor(limitParam), 100)
        : 10

    const kennels = await this.kennelsService.index(page, limit)

    return response.ok(kennels.toJSON())
  }

  async show({ params, response }: HttpContext) {
    const kennel = await this.kennelsService.show(Number(params.id))

    return response.ok({
      data: kennel,
    })
  }

  async store({ request, response }: HttpContext) {
    const payload = await request.validateUsing(createKennelValidator)

    const kennel = await this.kennelsService.store(payload)

    return response.created({
      message: 'Canil cadastrado com sucesso.',
      data: kennel,
    })
  }

  async update({ params, request, response }: HttpContext) {
    const payload = await request.validateUsing(updateKennelValidator)

    const kennel = await this.kennelsService.update(
      Number(params.id),
      payload
    )

    return response.ok({
      message: 'Canil atualizado com sucesso.',
      data: kennel,
    })
  }

  async destroy({ params, response }: HttpContext) {
    const result = await this.kennelsService.destroy(Number(params.id))

    return response.ok(result)
  }
}
