
import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Kennel from '#models/kennel'

export default class KennelSeeder extends BaseSeeder {
  async run() {
    // Cria a lista com os 15 canis disponíveis no hotel
    const kennels = Array.from({ length: 15 }, (_, index) => ({
      number: String(index + 1),
      isActive: true,
    }))

    // Cadastra os canis ou atualiza os que já existem, evitando duplicidade
    for (const kennel of kennels) {
      await Kennel.updateOrCreate(
        { number: kennel.number },
        { isActive: kennel.isActive }
      )
    }
  }
}
