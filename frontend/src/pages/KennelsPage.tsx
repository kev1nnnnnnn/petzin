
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
  Warehouse,
  CheckCircle2,
  XCircle,
} from 'lucide-react'

import { kennelService } from '@/services/kennelService'

interface Kennel {
  id: number
  number: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

interface KennelForm {
  number: string
  isActive: boolean
}

interface ApiError {
  message?: string
}

const initialForm: KennelForm = {
  number: '',
  isActive: true,
}

function extractList<T>(response: unknown): T[] {
  if (Array.isArray(response)) {
    return response as T[]
  }

  if (response && typeof response === 'object' && 'data' in response) {
    const data = response.data

    if (Array.isArray(data)) {
      return data as T[]
    }

    if (data && typeof data === 'object' && 'data' in data) {
      const nestedData = data.data

      if (Array.isArray(nestedData)) {
        return nestedData as T[]
      }
    }
  }

  return []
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

function KennelsPage() {
  const queryClient = useQueryClient()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingKennel, setEditingKennel] = useState<Kennel | null>(null)
  const [form, setForm] = useState<KennelForm>(initialForm)

  const {
    data: kennels = [],
    isLoading,
    isError,
  } = useQuery<Kennel[]>({
    queryKey: ['kennels'],
    queryFn: async () =>
      extractList<Kennel>(await kennelService.getAll()),
  })

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editingKennel) {
        return kennelService.update(editingKennel.id, {
          number: form.number.trim(),
          isActive: form.isActive,
        })
      }

      return kennelService.create({
        number: form.number.trim(),
      })
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kennels'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })

      toast.success(
        editingKennel
          ? 'Canil atualizado com sucesso!'
          : 'Canil cadastrado com sucesso!'
      )

      closeModal()
    },

    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          'Não foi possível salvar o canil. Verifique os dados.'
        )
      )
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => kennelService.delete(id),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kennels'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })

      toast.success('Canil excluído com sucesso!')
    },

    onError: (error) => {
      toast.error(
        getErrorMessage(error, 'Não foi possível excluir o canil.')
      )
    },
  })

  const filteredKennels = kennels.filter((kennel) => {
    const matchesSearch = kennel.number
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesFilter =
      filter === 'all' ||
      (filter === 'active' && kennel.isActive) ||
      (filter === 'inactive' && !kennel.isActive)

    return matchesSearch && matchesFilter
  })

  const activeCount = kennels.filter((kennel) => kennel.isActive).length
  const inactiveCount = kennels.length - activeCount
  const remainingKennels = Math.max(15 - kennels.length, 0)

  function openCreateModal() {
    setEditingKennel(null)
    setForm(initialForm)
    setIsModalOpen(true)
  }

  function openEditModal(kennel: Kennel) {
    setEditingKennel(kennel)

    setForm({
      number: kennel.number,
      isActive: kennel.isActive,
    })

    setIsModalOpen(true)
  }

  function closeModal() {
    setIsModalOpen(false)
    setEditingKennel(null)
    setForm(initialForm)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const number = form.number.trim()

    if (!number) {
      toast.error('Informe a identificação do canil.')
      return
    }

    if (number.length > 10) {
      toast.error('A identificação deve ter no máximo 10 caracteres.')
      return
    }

    if (!editingKennel && kennels.length >= 15) {
      toast.error('O hotel já atingiu o limite de 15 canis.')
      return
    }

    saveMutation.mutate()
  }

  function handleDelete(kennel: Kennel) {
    const confirmed = window.confirm(
      `Deseja realmente excluir o canil ${kennel.number}?`
    )

    if (confirmed) {
      deleteMutation.mutate(kennel.id)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Canis</h1>
          <p className="mt-1 text-sm text-slate-500">
            Gerencie os canis disponíveis para hospedagem.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          disabled={kennels.length >= 15}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={18} />
          Novo canil
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total de canis
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {kennels.length} / 15
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Warehouse size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Canis ativos
              </p>
              <p className="mt-2 text-2xl font-bold text-emerald-600">
                {activeCount}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <CheckCircle2 size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Canis inativos
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-500">
                {inactiveCount}
              </p>
            </div>
            <div className="rounded-xl bg-slate-100 p-3 text-slate-500">
              <XCircle size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Vagas para cadastro
              </p>
              <p className="mt-2 text-2xl font-bold text-blue-600">
                {remainingKennels}
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Plus size={22} />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar pela identificação do canil..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                filter === 'all'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              Todos
            </button>

            <button
              onClick={() => setFilter('active')}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                filter === 'active'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              Ativos
            </button>

            <button
              onClick={() => setFilter('inactive')}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                filter === 'inactive'
                  ? 'bg-slate-100 text-slate-700'
                  : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              Inativos
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Lista de canis</h2>
          <p className="mt-1 text-xs text-slate-500">
            {filteredKennels.length} canil(is) encontrado(s)
          </p>
        </div>

        {isLoading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Carregando canis...
          </div>
        ) : isError ? (
          <div className="p-10 text-center text-sm text-red-600">
            Não foi possível carregar os canis. Tente novamente.
          </div>
        ) : filteredKennels.length === 0 ? (
          <div className="p-10 text-center">
            <Warehouse className="mx-auto mb-3 text-slate-300" size={36} />
            <p className="font-medium text-slate-700">
              Nenhum canil encontrado
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Cadastre um novo canil para começar.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Canil</th>
                  <th className="px-5 py-3 font-semibold">Identificação</th>
                  <th className="px-5 py-3 font-semibold">Situação</th>
                  <th className="px-5 py-3 text-right font-semibold">
                    Ações
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredKennels.map((kennel) => (
                  <tr
                    key={kennel.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          <Warehouse size={19} />
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            Canil {kennel.number}
                          </p>
                          <p className="text-xs text-slate-400">
                            ID #{kennel.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {kennel.number}
                    </td>

                    <td className="px-5 py-4">
                      {kennel.isActive ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 size={14} />
                          Ativo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                          <XCircle size={14} />
                          Inativo
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(kennel)}
                          title="Editar canil"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(kennel)}
                          title="Excluir canil"
                          disabled={deleteMutation.isPending}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingKennel ? 'Editar canil' : 'Novo canil'}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Informe a identificação do canil.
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

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Identificação do canil
                </label>

                <input
                  type="text"
                  required
                  maxLength={10}
                  value={form.number}
                  onChange={(event) =>
                    setForm({ ...form, number: event.target.value })
                  }
                  placeholder="Ex.: 01"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {editingKennel && (
                <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Canil ativo
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Define se o canil pode receber novas reservas.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        isActive: event.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-blue-600"
                  />
                </label>
              )}

              {!editingKennel && (
                <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                  O canil será cadastrado automaticamente como ativo.
                  Restam {remainingKennels} vaga(s) para cadastro.
                </div>
              )}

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
                  disabled={saveMutation.isPending}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saveMutation.isPending
                    ? 'Salvando...'
                    : editingKennel
                      ? 'Salvar alterações'
                      : 'Cadastrar canil'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default KennelsPage
