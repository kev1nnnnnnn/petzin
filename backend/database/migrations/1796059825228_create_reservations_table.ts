
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'reservations'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')

      table
        .integer('owner_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('owners')
        .onDelete('RESTRICT')

      table.date('check_in').notNullable()
      table.date('check_out').notNullable()

      table
        .decimal('daily_rate', 10, 2)
        .unsigned()
        .notNullable()

      table
        .decimal('total_amount', 10, 2)
        .unsigned()
        .notNullable()
        .defaultTo(0)

      table
        .enum('status', ['confirmed', 'checked_in', 'checked_out', 'cancelled'])
        .notNullable()
        .defaultTo('confirmed')

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.index(['owner_id'])
      table.index(['check_in', 'check_out'])
      table.index(['status'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
