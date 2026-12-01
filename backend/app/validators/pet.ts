
import vine from '@vinejs/vine'

export const createPetValidator = vine.create({
  ownerId: vine.number().positive(),

  name: vine.string().trim().minLength(2).maxLength(120),

  species: vine.string().trim().minLength(2).maxLength(50),

  breed: vine.string().trim().maxLength(100).optional().nullable(),
})

export const updatePetValidator = vine.create({
  name: vine.string().trim().minLength(2).maxLength(120).optional(),

  species: vine.string().trim().minLength(2).maxLength(50).optional(),

  breed: vine.string().trim().maxLength(100).optional().nullable(),
})
