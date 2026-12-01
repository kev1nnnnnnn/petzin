
import { OwnerSchema } from '#database/schema'
import { hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'

import Pet from '#models/pet'
import Reservation from '#models/reservation'

export default class Owner extends OwnerSchema {
  @hasMany(() => Pet)
  declare pets: HasMany<typeof Pet>

  @hasMany(() => Reservation)
  declare reservations: HasMany<typeof Reservation>
}
