
import { KennelSchema } from '#database/schema'
import { hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'

import ReservationPet from '#models/reservation_pet'

export default class Kennel extends KennelSchema {
  @hasMany(() => ReservationPet)
  declare reservationPets: HasMany<typeof ReservationPet>
}
