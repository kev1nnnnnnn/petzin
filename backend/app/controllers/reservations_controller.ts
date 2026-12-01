
import type { HttpContext } from '@adonisjs/core/http'

import ReservationsService from '#services/reservation_service'
import {
  createReservationValidator,
  updateReservationStatusValidator,
} from '#validators/reservation'

export default class ReservationsController {
  private reservationsService = new ReservationsService()

  async index({ request, response }: HttpContext) {
    const page = Math.max(1, Number(request.input('page', 1)) || 1)
    const limit = Math.min(
      100,
      Math.max(1, Number(request.input('limit', 10)) || 10),
    )

    const reservations = await this.reservationsService.index(page, limit)

    return response.ok(reservations)
  }

  async show({ params, response }: HttpContext) {
    const reservation = await this.reservationsService.show(
      Number(params.id),
    )

    return response.ok({
      data: reservation,
    })
  }

  async store({ request, response }: HttpContext) {
    const payload = await request.validateUsing(createReservationValidator)

    const reservation = await this.reservationsService.store(payload)

    return response.created({
      message: 'Reserva criada com sucesso.',
      data: reservation,
    })
  }

  async updateStatus({ params, request, response }: HttpContext) {
    const payload = await request.validateUsing(
      updateReservationStatusValidator,
    )

    const reservation = await this.reservationsService.updateStatus(
      Number(params.id),
      payload.status,
    )

    return response.ok({
      message: 'Status da reserva atualizado com sucesso.',
      data: reservation,
    })
  }
}
