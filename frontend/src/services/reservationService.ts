
import { api } from '@/lib/api'

export type ReservationStatus =
  | 'confirmed'
  | 'checked_in'
  | 'checked_out'
  | 'cancelled'

export interface Reservation {
  id: number
  ownerId: number
  petIds?: number[]
  checkIn: string
  checkOut: string
  dailyRate: string
  totalAmount: string
  status: ReservationStatus
  createdAt: string
  updatedAt?: string
}

export interface CreateReservationData {
  ownerId: number
  petIds: number[]
  checkIn: string
  checkOut: string
}

export interface PaginationMeta {
  total: number
  perPage: number
  currentPage: number
  lastPage: number
  firstPage: number
  firstPageUrl: string | null
  lastPageUrl: string | null
  nextPageUrl: string | null
  previousPageUrl: string | null
}

export interface PaginatedResponse<T> {
  meta: PaginationMeta
  data: T[]
}

interface ApiResponse<T> {
  message?: string
  data: T
}

export const reservationService = {
  // Busca as reservas com paginação
  async getAll(
    page = 1,
    limit = 10
  ): Promise<PaginatedResponse<Reservation>> {
    const response = await api.get<PaginatedResponse<Reservation>>(
      '/reservations',
      {
        params: { page, limit },
      }
    )

    return response.data
  },

  // Busca os detalhes de uma reserva
  async getById(id: number): Promise<Reservation> {
    const response = await api.get<ApiResponse<Reservation>>(
      `/reservations/${id}`
    )

    return response.data.data
  },

  // Cria uma nova reserva
  async create(data: CreateReservationData): Promise<Reservation> {
    const response = await api.post<ApiResponse<Reservation>>(
      '/reservations',
      data
    )

    return response.data.data
  },

  // Atualiza o status da reserva
  async updateStatus(
    id: number,
    status: ReservationStatus
  ): Promise<Reservation> {
    const response = await api.patch<ApiResponse<Reservation>>(
      `/reservations/${id}/status`,
      { status }
    )

    return response.data.data
  },
}
