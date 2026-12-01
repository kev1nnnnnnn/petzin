
import { api } from '@/lib/api'

export interface Kennel {
  id: number
  number: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateKennelData {
  number: string
}

export interface UpdateKennelData {
  number?: string
  isActive?: boolean
}

interface ApiResponse<T> {
  message?: string
  data: T
}

export const kennelService = {
  async getAll(): Promise<Kennel[]> {
    const response = await api.get<ApiResponse<Kennel[]>>('/kennels')
    return response.data.data
  },

  async getById(id: number): Promise<Kennel> {
    const response = await api.get<ApiResponse<Kennel>>(`/kennels/${id}`)
    return response.data.data
  },

  async create(data: CreateKennelData) {
    const response = await api.post<ApiResponse<Kennel>>('/kennels', data)
    return response.data
  },

  async update(id: number, data: UpdateKennelData) {
    const response = await api.patch<ApiResponse<Kennel>>(
      `/kennels/${id}`,
      data
    )
    return response.data
  },

  async delete(id: number) {
    const response = await api.delete(`/kennels/${id}`)
    return response.data
  },
}
