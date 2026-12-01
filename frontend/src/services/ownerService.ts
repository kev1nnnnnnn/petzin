
import { api } from '@/lib/api'

export interface Owner {
  id: number
  name: string
  phone: string
  email: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateOwnerData {
  name: string
  phone: string
  email: string
}

export interface UpdateOwnerData {
  name?: string
  phone?: string
  email?: string | null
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

export const ownersService = {
  async getAll(
    page = 1,
    limit = 10
  ): Promise<PaginatedResponse<Owner>> {
    const response = await api.get<PaginatedResponse<Owner>>('/owners', {
      params: { page, limit },
    })

    return response.data
  },

  async getById(id: number): Promise<Owner> {
    const response = await api.get<{ data: Owner }>(`/owners/${id}`)

    return response.data.data
  },

  async create(data: CreateOwnerData) {
    const response = await api.post('/owners', data)

    return response.data
  },

  async update(id: number, data: UpdateOwnerData) {
    const response = await api.patch(`/owners/${id}`, data)

    return response.data
  },

  async delete(id: number) {
    const response = await api.delete(`/owners/${id}`)

    return response.data
  },
}
