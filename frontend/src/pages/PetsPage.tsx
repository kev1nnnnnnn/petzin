
import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { toast } from 'sonner'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  PawPrint,
  UserRound,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

import { petService } from '@/services/petService'
import { ownersService } from '@/services/ownerService'
import type {
  Owner,
  PaginatedResponse,
} from '@/services/ownerService'

interface Pet {
  id: number
  ownerId: number
  name: string
  species: string
  breed: string | null
  createdAt: string
  updatedAt: string
}

interface PetForm {
  ownerId: string
  name: string
  species: string
  breed: string
}

interface ApiError {
  message?: string
}

const initialForm: PetForm = {
  ownerId: '',
  name: '',
  species: '',
  breed: '',
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiError>(error)) {
    const message = error.response?.data?.message

    if (typeof message === 'string' && message.trim()) {
      return message
    }
  }

  return fallback
}

function PetsPage() {
  const queryClient = useQueryClient()

  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingPet, setEditingPet] = useState<Pet | null>(null)
  const [form, setForm] = useState<PetForm>(initialForm)

  const {
    data: petsResponse,
    isLoading,
    isError,
  } = useQuery<PaginatedResponse<Pet>>({
    queryKey: ['pets', page, limit],
    queryFn: () => petService.getAll(page, limit),
  })

  const pets: Pet[] = petsResponse?.data ?? []
  const pagination = petsResponse?.meta

  // O formulário precisa consultar os proprietários disponíveis para seleção.
  const {
    data: ownersResponse,
    isLoading: isLoadingOwners,
  } = useQuery<PaginatedResponse<Owner>>({
    queryKey: ['owners', 'select'],
    queryFn: () => ownersService.getAll(1, 100),
  })

  const owners: Owner[] = ownersResponse?.data ?? []

  const saveMutation = useMutation({
    mutationFn: async () => {
      const commonData = {
        name: form.name.trim(),
        species: form.species.trim(),
        breed: form.breed.trim() || null,
      }

      if (editingPet) {
        return petService.update(editingPet.id, commonData)
      }

      return petService.create({
        ...commonData,
        ownerId: Number(form.ownerId),
      })
    },

    onSuccess: async () => {
      setPage(1)

      await queryClient.invalidateQueries({ queryKey: ['pets'] })
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] })

      toast.success(
        editingPet
          ? 'Animal atualizado com sucesso!'
          : 'Animal cadastrado com sucesso!'
      )

      closeModal()
    },

    onError: (error: unknown) => {
      toast.error(
        getErrorMessage(
          error,
          'Não foi possível salvar o animal. Verifique os dados.'
        )
      )
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => petService.delete(id),

    onSuccess: async () => {
      if (pets.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1)
      }

      await queryClient.invalidateQueries({ queryKey: ['pets'] })
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] })

      toast.success('Animal excluído com sucesso!')
    },

    onError: (error: unknown) => {
      toast.error(
        getErrorMessage(error, 'Não foi possível excluir o animal.')
      )
    },
  })

  const filteredPets = pets.filter((pet: Pet) => {
    const term = search.toLowerCase().trim()
    const owner = owners.find((item: Owner) => item.id === pet.ownerId)

    return (
      pet.name.toLowerCase().includes(term) ||
      pet.species.toLowerCase().includes(term) ||
      (pet.breed ?? '').toLowerCase().includes(term) ||
      (owner?.name ?? '').toLowerCase().includes(term)
    )
  })

  const total = pagination?.total ?? 0
  const currentPage = pagination?.currentPage ?? page
  const lastPage = Math.max(pagination?.lastPage ?? 1, 1)
  const perPage = pagination?.perPage ?? limit

  const firstItem = total === 0 ? 0 : (currentPage - 1) * perPage + 1
  const lastItem = Math.min(currentPage * perPage, total)

  function closeModal() {
    setIsModalOpen(false)
    setEditingPet(null)
    setForm(initialForm)
  }

  function openCreateModal() {
    setEditingPet(null)
    setForm(initialForm)
    setIsModalOpen(true)
  }

  function openEditModal(pet: Pet) {
    setEditingPet(pet)

    setForm({
      ownerId: String(pet.ownerId),
      name: pet.name,
      species: pet.species,
      breed: pet.breed ?? '',
    })

    setIsModalOpen(true)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!editingPet && !form.ownerId) {
      toast.warning('Selecione um proprietário.')
      return
    }

    if (form.name.trim().length < 2) {
      toast.warning('Informe um nome com pelo menos 2 caracteres.')
      return
    }

    if (form.species.trim().length < 2) {
      toast.warning('Informe uma espécie válida.')
      return
    }

    saveMutation.mutate()
  }

  function handleDelete(pet: Pet) {
    const confirmed = window.confirm(
      `Deseja realmente excluir o animal ${pet.name}?`
    )

    if (confirmed) {
      deleteMutation.mutate(pet.id)
    }
  }

  function handleLimitChange(value: number) {
    setLimit(value)
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Animais</h1>
          <p className="mt-1 text-sm text-slate-500">
            Gerencie os animais cadastrados no PetzIn.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Novo animal
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por animal, espécie, raça ou proprietário..."
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Lista de animais</h2>
          <p className="mt-1 text-xs text-slate-500">
            {filteredPets.length} animal(is) nesta página de {total} no total
          </p>
        </div>

        {isLoading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Carregando animais...
          </div>
        ) : isError ? (
          <div className="p-10 text-center text-sm text-red-600">
            Não foi possível carregar os animais. Tente novamente.
          </div>
        ) : filteredPets.length === 0 ? (
          <div className="p-10 text-center">
            <PawPrint className="mx-auto mb-3 text-slate-300" size={36} />

            <p className="font-medium text-slate-700">
              Nenhum animal encontrado
            </p>

            <p className="mt-1 text-sm text-slate-500">
              {search
                ? 'Tente buscar por outro animal, espécie, raça ou proprietário.'
                : 'Cadastre um animal para começar.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Animal</th>
                  <th className="px-5 py-3 font-semibold">Espécie</th>
                  <th className="px-5 py-3 font-semibold">Raça</th>
                  <th className="px-5 py-3 font-semibold">Proprietário</th>
                  <th className="px-5 py-3 text-right font-semibold">
                    Ações
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredPets.map((pet: Pet) => {
                  const owner = owners.find(
                    (item: Owner) => item.id === pet.ownerId
                  )

                  return (
                    <tr key={pet.id} className="transition hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                            <PawPrint size={19} />
                          </div>

                          <div>
                            <p className="font-semibold text-slate-800">
                              {pet.name}
                            </p>
                            <p className="text-xs text-slate-400">
                              ID #{pet.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {pet.species}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {pet.breed || 'Não informada'}
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-2 text-slate-600">
                          <UserRound size={15} className="text-slate-400" />
                          {owner?.name ?? `Proprietário #${pet.ownerId}`}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditModal(pet)}
                            title="Editar animal"
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => handleDelete(pet)}
                            title="Excluir animal"
                            disabled={deleteMutation.isPending}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {!isLoading && !isError && total > 0 && (
          <div className="flex flex-col gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2 text-sm text-slate-500 sm:flex-row sm:items-center sm:gap-4">
              <span>
                Mostrando{' '}
                <strong className="text-slate-700">{firstItem}</strong>
                {' '}a{' '}
                <strong className="text-slate-700">{lastItem}</strong>
                {' '}de{' '}
                <strong className="text-slate-700">{total}</strong>
              </span>

              <div className="flex items-center gap-2">
                <label htmlFor="pets-limit">Por página:</label>

                <select
                  id="pets-limit"
                  value={limit}
                  onChange={(event) =>
                    handleLimitChange(Number(event.target.value))
                  }
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm text-slate-700 outline-none focus:border-blue-500"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <span className="text-sm text-slate-500">
                Página {currentPage} de {lastPage}
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPage((currentPage) => currentPage - 1)}
                  disabled={currentPage <= 1 || isLoading}
                  title="Página anterior"
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  type="button"
                  onClick={() => setPage((currentPage) => currentPage + 1)}
                  disabled={currentPage >= lastPage || isLoading}
                  title="Próxima página"
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingPet ? 'Editar animal' : 'Novo animal'}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Preencha os dados do animal.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {!editingPet && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Proprietário
                  </label>

                  <select
                    required
                    value={form.ownerId}
                    onChange={(event) =>
                      setForm({ ...form, ownerId: event.target.value })
                    }
                    disabled={isLoadingOwners}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                  >
                    <option value="">
                      {isLoadingOwners
                        ? 'Carregando proprietários...'
                        : 'Selecione um proprietário'}
                    </option>

                    {owners.map((owner: Owner) => (
                      <option key={owner.id} value={owner.id}>
                        {owner.name}
                      </option>
                    ))}
                  </select>

                  {!isLoadingOwners && owners.length === 0 && (
                    <p className="mt-1 text-xs text-amber-600">
                      Cadastre um proprietário antes de cadastrar um animal.
                    </p>
                  )}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Nome do animal
                </label>

                <input
                  required
                  minLength={2}
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="Ex.: Thor"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Espécie
                </label>

                <input
                  required
                  minLength={2}
                  value={form.species}
                  onChange={(event) =>
                    setForm({ ...form, species: event.target.value })
                  }
                  placeholder="Ex.: Cachorro ou Gato"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Raça
                </label>

                <input
                  value={form.breed}
                  onChange={(event) =>
                    setForm({ ...form, breed: event.target.value })
                  }
                  placeholder="Ex.: Golden Retriever"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={
                    saveMutation.isPending ||
                    (!editingPet && (owners.length === 0 || isLoadingOwners))
                  }
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saveMutation.isPending
                    ? 'Salvando...'
                    : editingPet
                      ? 'Salvar alterações'
                      : 'Cadastrar animal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default PetsPage
