
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'reservations'

  async up() {
    this.schema.raw(`
      ALTER TABLE ${this.tableName}
      ADD CONSTRAINT chk_reservations_dates
      CHECK (check_out > check_in)
    `)
  }

  async down() {
    this.schema.raw(`
      ALTER TABLE ${this.tableName}
      DROP CHECK chk_reservations_dates
    `)
  }
}
