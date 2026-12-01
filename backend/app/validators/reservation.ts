
import vine from '@vinejs/vine'

export const createReservationValidator = vine.create({
  ownerId: vine.number().positive(),

  petIds: vine.array(
    vine.number().positive()
  ).minLength(1).distinct(),

  checkIn: vine.date(),

  checkOut: vine.date(),
})

export const updateReservationStatusValidator = vine.create({
  status: vine.enum([
    'confirmed',
    'checked_in',
    'checked_out',
    'cancelled',
  ]),
})
