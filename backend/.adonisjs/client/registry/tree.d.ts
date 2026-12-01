/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  auth: {
    newAccount: {
      store: typeof routes['auth.new_account.store']
    }
    accessTokens: {
      store: typeof routes['auth.access_tokens.store']
    }
  }
  profile: {
    profile: {
      show: typeof routes['profile.profile.show']
    }
    accessTokens: {
      destroy: typeof routes['profile.access_tokens.destroy']
    }
  }
  owners: {
    owners: {
      index: typeof routes['owners.owners.index']
      show: typeof routes['owners.owners.show']
      store: typeof routes['owners.owners.store']
      update: typeof routes['owners.owners.update']
      destroy: typeof routes['owners.owners.destroy']
    }
  }
  pets: {
    pets: {
      index: typeof routes['pets.pets.index']
      show: typeof routes['pets.pets.show']
      store: typeof routes['pets.pets.store']
      update: typeof routes['pets.pets.update']
      destroy: typeof routes['pets.pets.destroy']
    }
  }
  kennels: {
    kennels: {
      index: typeof routes['kennels.kennels.index']
      show: typeof routes['kennels.kennels.show']
      store: typeof routes['kennels.kennels.store']
      update: typeof routes['kennels.kennels.update']
      destroy: typeof routes['kennels.kennels.destroy']
    }
  }
  reservations: {
    reservations: {
      index: typeof routes['reservations.reservations.index']
      show: typeof routes['reservations.reservations.show']
      store: typeof routes['reservations.reservations.store']
      updateStatus: typeof routes['reservations.reservations.update_status']
    }
  }
}
