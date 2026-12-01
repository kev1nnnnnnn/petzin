/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

export type { Route, Path } from './schema.d.ts'

const placeholder: any = {}

const routes = {
  'auth.new_account.store': {
    methods: ["POST"],
    pattern: '/api/v1/auth/signup',
    tokens: [[0,"api"],[0,"v1"],[0,"auth"],[0,"signup"]],
    types: placeholder as Registry['auth.new_account.store']['types'],
  },
  'auth.access_tokens.store': {
    methods: ["POST"],
    pattern: '/api/v1/auth/login',
    tokens: [[0,"api"],[0,"v1"],[0,"auth"],[0,"login"]],
    types: placeholder as Registry['auth.access_tokens.store']['types'],
  },
  'profile.profile.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/account/profile',
    tokens: [[0,"api"],[0,"v1"],[0,"account"],[0,"profile"]],
    types: placeholder as Registry['profile.profile.show']['types'],
  },
  'profile.access_tokens.destroy': {
    methods: ["POST"],
    pattern: '/api/v1/account/logout',
    tokens: [[0,"api"],[0,"v1"],[0,"account"],[0,"logout"]],
    types: placeholder as Registry['profile.access_tokens.destroy']['types'],
  },
  'owners.owners.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/owners',
    tokens: [[0,"api"],[0,"v1"],[0,"owners"]],
    types: placeholder as Registry['owners.owners.index']['types'],
  },
  'owners.owners.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/owners/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"owners"],[1,"id"]],
    types: placeholder as Registry['owners.owners.show']['types'],
  },
  'owners.owners.store': {
    methods: ["POST"],
    pattern: '/api/v1/owners',
    tokens: [[0,"api"],[0,"v1"],[0,"owners"]],
    types: placeholder as Registry['owners.owners.store']['types'],
  },
  'owners.owners.update': {
    methods: ["PATCH"],
    pattern: '/api/v1/owners/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"owners"],[1,"id"]],
    types: placeholder as Registry['owners.owners.update']['types'],
  },
  'owners.owners.destroy': {
    methods: ["DELETE"],
    pattern: '/api/v1/owners/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"owners"],[1,"id"]],
    types: placeholder as Registry['owners.owners.destroy']['types'],
  },
  'pets.pets.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/pets',
    tokens: [[0,"api"],[0,"v1"],[0,"pets"]],
    types: placeholder as Registry['pets.pets.index']['types'],
  },
  'pets.pets.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/pets/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"pets"],[1,"id"]],
    types: placeholder as Registry['pets.pets.show']['types'],
  },
  'pets.pets.store': {
    methods: ["POST"],
    pattern: '/api/v1/pets',
    tokens: [[0,"api"],[0,"v1"],[0,"pets"]],
    types: placeholder as Registry['pets.pets.store']['types'],
  },
  'pets.pets.update': {
    methods: ["PATCH"],
    pattern: '/api/v1/pets/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"pets"],[1,"id"]],
    types: placeholder as Registry['pets.pets.update']['types'],
  },
  'pets.pets.destroy': {
    methods: ["DELETE"],
    pattern: '/api/v1/pets/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"pets"],[1,"id"]],
    types: placeholder as Registry['pets.pets.destroy']['types'],
  },
  'kennels.kennels.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/kennels',
    tokens: [[0,"api"],[0,"v1"],[0,"kennels"]],
    types: placeholder as Registry['kennels.kennels.index']['types'],
  },
  'kennels.kennels.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/kennels/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"kennels"],[1,"id"]],
    types: placeholder as Registry['kennels.kennels.show']['types'],
  },
  'kennels.kennels.store': {
    methods: ["POST"],
    pattern: '/api/v1/kennels',
    tokens: [[0,"api"],[0,"v1"],[0,"kennels"]],
    types: placeholder as Registry['kennels.kennels.store']['types'],
  },
  'kennels.kennels.update': {
    methods: ["PATCH"],
    pattern: '/api/v1/kennels/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"kennels"],[1,"id"]],
    types: placeholder as Registry['kennels.kennels.update']['types'],
  },
  'kennels.kennels.destroy': {
    methods: ["DELETE"],
    pattern: '/api/v1/kennels/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"kennels"],[1,"id"]],
    types: placeholder as Registry['kennels.kennels.destroy']['types'],
  },
  'reservations.reservations.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/reservations',
    tokens: [[0,"api"],[0,"v1"],[0,"reservations"]],
    types: placeholder as Registry['reservations.reservations.index']['types'],
  },
  'reservations.reservations.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/reservations/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"reservations"],[1,"id"]],
    types: placeholder as Registry['reservations.reservations.show']['types'],
  },
  'reservations.reservations.store': {
    methods: ["POST"],
    pattern: '/api/v1/reservations',
    tokens: [[0,"api"],[0,"v1"],[0,"reservations"]],
    types: placeholder as Registry['reservations.reservations.store']['types'],
  },
  'reservations.reservations.update_status': {
    methods: ["PATCH"],
    pattern: '/api/v1/reservations/:id/status',
    tokens: [[0,"api"],[0,"v1"],[0,"reservations"],[1,"id"],[0,"status"]],
    types: placeholder as Registry['reservations.reservations.update_status']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
