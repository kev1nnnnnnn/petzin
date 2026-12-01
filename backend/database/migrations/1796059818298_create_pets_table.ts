
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'pets'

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

      table.string('name', 120).notNullable()
      table.string('species', 50).notNullable()
      table.string('breed', 100).nullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.index(['owner_id'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
