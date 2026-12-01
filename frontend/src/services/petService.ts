
import { api } from '@/lib/api'

export interface Pet {
  id: number
  ownerId: number
  name: string
  species: string
  breed: string | null
  createdAt: string
  updatedAt: string
}

export interface CreatePetData {
  ownerId: number
  name: string
  species: string
  breed?: string | null
}

export interface UpdatePetData {
  name?: string
  species?: string
  breed?: string | null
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

export const petService = {
  // Busca os animais com paginação.
  async getAll(
    page = 1,
    limit = 10
  ): Promise<PaginatedResponse<Pet>> {
    const response = await api.get<PaginatedResponse<Pet>>('/pets', {
      params: { page, limit },
    })

    return response.data
  },

  // Busca um animal pelo ID.
  async getById(id: number) {
    const response = await api.get<{ data: Pet }>(`/pets/${id}`)

    return response.data.data
  },

  // Cadastra um novo animal.
  async create(data: CreatePetData) {
    const response = await api.post('/pets', data)

    return response.data
  },

  // Atualiza os dados de um animal.
  async update(id: number, data: UpdatePetData) {
    const response = await api.patch(`/pets/${id}`, data)

    return response.data
  },

  // Exclui um animal.
  async delete(id: number) {
    const response = await api.delete(`/pets/${id}`)

    return response.data
  },
}
