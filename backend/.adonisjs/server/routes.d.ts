import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'auth.new_account.store': { paramsTuple?: []; params?: {} }
    'auth.access_tokens.store': { paramsTuple?: []; params?: {} }
    'profile.profile.show': { paramsTuple?: []; params?: {} }
    'profile.access_tokens.destroy': { paramsTuple?: []; params?: {} }
    'owners.owners.index': { paramsTuple?: []; params?: {} }
    'owners.owners.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'owners.owners.store': { paramsTuple?: []; params?: {} }
    'owners.owners.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'owners.owners.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'pets.pets.index': { paramsTuple?: []; params?: {} }
    'pets.pets.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'pets.pets.store': { paramsTuple?: []; params?: {} }
    'pets.pets.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'pets.pets.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'kennels.kennels.index': { paramsTuple?: []; params?: {} }
    'kennels.kennels.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'kennels.kennels.store': { paramsTuple?: []; params?: {} }
    'kennels.kennels.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'kennels.kennels.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'reservations.reservations.index': { paramsTuple?: []; params?: {} }
    'reservations.reservations.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'reservations.reservations.store': { paramsTuple?: []; params?: {} }
    'reservations.reservations.update_status': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  GET: {
    'profile.profile.show': { paramsTuple?: []; params?: {} }
    'owners.owners.index': { paramsTuple?: []; params?: {} }
    'owners.owners.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'pets.pets.index': { paramsTuple?: []; params?: {} }
    'pets.pets.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'kennels.kennels.index': { paramsTuple?: []; params?: {} }
    'kennels.kennels.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'reservations.reservations.index': { paramsTuple?: []; params?: {} }
    'reservations.reservations.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  HEAD: {
    'profile.profile.show': { paramsTuple?: []; params?: {} }
    'owners.owners.index': { paramsTuple?: []; params?: {} }
    'owners.owners.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'pets.pets.index': { paramsTuple?: []; params?: {} }
    'pets.pets.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'kennels.kennels.index': { paramsTuple?: []; params?: {} }
    'kennels.kennels.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'reservations.reservations.index': { paramsTuple?: []; params?: {} }
    'reservations.reservations.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  POST: {
    'auth.new_account.store': { paramsTuple?: []; params?: {} }
    'auth.access_tokens.store': { paramsTuple?: []; params?: {} }
    'profile.access_tokens.destroy': { paramsTuple?: []; params?: {} }
    'owners.owners.store': { paramsTuple?: []; params?: {} }
    'pets.pets.store': { paramsTuple?: []; params?: {} }
    'kennels.kennels.store': { paramsTuple?: []; params?: {} }
    'reservations.reservations.store': { paramsTuple?: []; params?: {} }
  }
  PATCH: {
    'owners.owners.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'pets.pets.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'kennels.kennels.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'reservations.reservations.update_status': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  DELETE: {
    'owners.owners.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'pets.pets.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'kennels.kennels.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}