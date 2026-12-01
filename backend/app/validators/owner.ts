
import vine from '@vinejs/vine'

export const createOwnerValidator = vine.create({
  name: vine.string().trim().minLength(2).maxLength(150),

  phone: vine.string().trim().minLength(8).maxLength(20),

  email: vine.string().trim().email().maxLength(180).optional().nullable(),
})

export const updateOwnerValidator = vine.create({
  name: vine.string().trim().minLength(2).maxLength(150).optional(),

  phone: vine.string().trim().minLength(8).maxLength(20).optional(),

  email: vine.string().trim().email().maxLength(180).optional().nullable(),
})
