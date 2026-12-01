
import { ReservationSchema } from '#database/schema'
import { belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'

import Owner from '#models/owner'
import ReservationPet from '#models/reservation_pet'

export default class Reservation extends ReservationSchema {
  @belongsTo(() => Owner)
  declare owner: BelongsTo<typeof Owner>

  @hasMany(() => ReservationPet)
  declare reservationPets: HasMany<typeof ReservationPet>
}
