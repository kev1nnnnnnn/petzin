
import vine from '@vinejs/vine'

export const createKennelValidator = vine.create({
  number: vine.string().trim().minLength(1).maxLength(10),
})

export const updateKennelValidator = vine.create({
  number: vine.string().trim().minLength(1).maxLength(10).optional(),

  isActive: vine.boolean().optional(),
})
