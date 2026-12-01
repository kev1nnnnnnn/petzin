
/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
*/

import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'
import { controllers } from '#generated/controllers'

import OwnersController from '#controllers/owners_controller'
import PetsController from '#controllers/pets_controller'
import KennelsController from '#controllers/kennels_controller'
import ReservationsController from '#controllers/reservations_controller'

router.get('/', () => {
  return { hello: 'world' }
})

router
  .group(() => {
    // =====================================================
    // AUTHENTICATION
    // =====================================================

    router
      .group(() => {
        router.post('signup', [controllers.NewAccount, 'store'])
        router.post('login', [controllers.AccessTokens, 'store'])
      })
      .prefix('auth')
      .as('auth')

    // =====================================================
    // ACCOUNT
    // =====================================================

    router
      .group(() => {
        router.get('profile', [controllers.Profile, 'show'])
        router.post('logout', [controllers.AccessTokens, 'destroy'])
      })
      .prefix('account')
      .as('profile')
      .use(middleware.auth())

    // =====================================================
    // OWNERS
    // =====================================================

    router
      .group(() => {
        router.get('/', [OwnersController, 'index'])
        router.get('/:id', [OwnersController, 'show'])
        router.post('/', [OwnersController, 'store'])
        router.patch('/:id', [OwnersController, 'update'])
        router.delete('/:id', [OwnersController, 'destroy'])
      })
      .prefix('owners')
      .as('owners')

    // =====================================================
    // PETS
    // =====================================================

    router
      .group(() => {
        router.get('/', [PetsController, 'index'])
        router.get('/:id', [PetsController, 'show'])
        router.post('/', [PetsController, 'store'])
        router.patch('/:id', [PetsController, 'update'])
        router.delete('/:id', [PetsController, 'destroy'])
      })
      .prefix('pets')
      .as('pets')

    // =====================================================
    // KENNELS
    // =====================================================

    router
      .group(() => {
        router.get('/', [KennelsController, 'index'])
        router.get('/:id', [KennelsController, 'show'])
        router.post('/', [KennelsController, 'store'])
        router.patch('/:id', [KennelsController, 'update'])
        router.delete('/:id', [KennelsController, 'destroy'])
      })
      .prefix('kennels')
      .as('kennels')

    // =====================================================
    // RESERVATIONS
    // =====================================================

    router
      .group(() => {
        router.get('/', [ReservationsController, 'index'])
        router.get('/:id', [ReservationsController, 'show'])
        router.post('/', [ReservationsController, 'store'])
        router.patch('/:id/status', [
          ReservationsController,
          'updateStatus',
        ])
      })
      .prefix('reservations')
      .as('reservations')
  })
  .prefix('/api/v1')
