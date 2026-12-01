
import { ReservationPetSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

import Reservation from '#models/reservation'
import Pet from '#models/pet'
import Kennel from '#models/kennel'

export default class ReservationPet extends ReservationPetSchema {
  @belongsTo(() => Reservation)
  declare reservation: BelongsTo<typeof Reservation>

  @belongsTo(() => Pet)
  declare pet: BelongsTo<typeof Pet>

  @belongsTo(() => Kennel)
  declare kennel: BelongsTo<typeof Kennel>
}
