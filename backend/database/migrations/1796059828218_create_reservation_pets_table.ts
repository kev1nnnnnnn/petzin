
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'reservation_pets'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')

      table
        .integer('reservation_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('reservations')
        .onDelete('CASCADE')

      table
        .integer('pet_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('pets')
        .onDelete('RESTRICT')

      table
        .integer('kennel_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('kennels')
        .onDelete('RESTRICT')

      table.timestamp('created_at').notNullable()

      table.unique(['reservation_id', 'pet_id'])
      table.index(['kennel_id'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
