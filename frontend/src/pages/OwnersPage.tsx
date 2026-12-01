
import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  UserRound,
  Mail,
  Phone,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { toast } from 'sonner'
import axios from 'axios'

import { ownersService } from '@/services/ownerService'

interface Owner {
  id: number
  name: string
  phone: string
  email: string | null
  createdAt: string
  updatedAt: string
}

interface OwnerForm {
  name: string
  phone: string
  email: string
}

interface PaginationMeta {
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

interface PaginatedOwners {
  meta: PaginationMeta
  data: Owner[]
}

const initialForm: OwnerForm = {
  name: '',
  phone: '',
  email: '',
}

function OwnersPage() {
  const queryClient = useQueryClient()

  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingOwner, setEditingOwner] = useState<Owner | null>(null)
  const [form, setForm] = useState<OwnerForm>(initialForm)

  const {
    data: ownersResponse,
    isLoading,
    isError,
  } = useQuery<PaginatedOwners>({
    queryKey: ['owners', page, limit],
    queryFn: () => ownersService.getAll(page, limit),
  })

  const owners = ownersResponse?.data ?? []
  const pagination = ownersResponse?.meta

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
      }

      if (editingOwner) {
        return ownersService.update(editingOwner.id, payload)
      }

      return ownersService.create(payload)
    },

    onSuccess: () => {
      setPage(1)

      queryClient.invalidateQueries({ queryKey: ['owners'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })

      toast.success(
        editingOwner
          ? 'Proprietário atualizado com sucesso!'
          : 'Proprietário cadastrado com sucesso!'
      )

      closeModal()
    },

    onError: (error) => {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message

        toast.error(
          typeof message === 'string'
            ? message
            : 'Não foi possível salvar o proprietário. Verifique os dados.'
        )
        return
      }

      toast.error('Não foi possível salvar o proprietário.')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => ownersService.delete(id),

    onSuccess: async () => {
      // Se o último registro da página for excluído, volta uma página.
      if (owners.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1)
      }

      await queryClient.invalidateQueries({ queryKey: ['owners'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })

      toast.success('Proprietário excluído com sucesso!')
    },

    onError: (error) => {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status
        const message = error.response?.data?.message

        if (status === 409) {
          toast.error(
            typeof message === 'string'
              ? message
              : 'Não é possível excluir um proprietário que possui reservas ou animais cadastrados.'
          )
          return
        }

        toast.error(
          typeof message === 'string'
            ? message
            : 'Não foi possível excluir o proprietário.'
        )
        return
      }

      toast.error('Não foi possível excluir o proprietário.')
    },
  })

  const filteredOwners = owners.filter((owner) => {
    const term = search.toLowerCase().trim()

    return (
      owner.name.toLowerCase().includes(term) ||
      (owner.email ?? '').toLowerCase().includes(term) ||
      owner.phone.includes(term)
    )
  })

  const total = pagination?.total ?? 0
  const currentPage = pagination?.currentPage ?? page
  const lastPage = Math.max(pagination?.lastPage ?? 1, 1)
  const perPage = pagination?.perPage ?? limit

  const firstItem = total === 0 ? 0 : (currentPage - 1) * perPage + 1
  const lastItem = Math.min(currentPage * perPage, total)

  function openCreateModal() {
    setEditingOwner(null)
    setForm(initialForm)
    setIsModalOpen(true)
  }

  function openEditModal(owner: Owner) {
    setEditingOwner(owner)

    setForm({
      name: owner.name,
      phone: owner.phone,
      email: owner.email ?? '',
    })

    setIsModalOpen(true)
  }

  function closeModal() {
    setIsModalOpen(false)
    setEditingOwner(null)
    setForm(initialForm)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (form.name.trim().length < 2) {
      toast.warning('Informe um nome com pelo menos 2 caracteres.')
      return
    }

    if (!form.phone.trim()) {
      toast.warning('Informe o telefone do proprietário.')
      return
    }

    if (!form.email.trim()) {
      toast.warning('Informe o e-mail do proprietário.')
      return
    }

    saveMutation.mutate()
  }

  function handleDelete(owner: Owner) {
    const confirmed = window.confirm(
      `Deseja realmente excluir o proprietário ${owner.name}?`
    )

    if (confirmed) {
      deleteMutation.mutate(owner.id)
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
          <h1 className="text-2xl font-bold text-slate-900">Proprietários</h1>
          <p className="mt-1 text-sm text-slate-500">
            Gerencie os proprietários cadastrados no PetzIn.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Novo proprietário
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
            placeholder="Buscar por nome, e-mail ou telefone..."
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-semibold text-slate-900">
              Lista de proprietários
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {filteredOwners.length} registro(s) nesta página de {total} no total
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Carregando proprietários...
          </div>
        ) : isError ? (
          <div className="p-10 text-center text-sm text-red-600">
            Não foi possível carregar os proprietários. Tente novamente.
          </div>
        ) : filteredOwners.length === 0 ? (
          <div className="p-10 text-center">
            <UserRound className="mx-auto mb-3 text-slate-300" size={36} />

            <p className="font-medium text-slate-700">
              Nenhum proprietário encontrado
            </p>

            <p className="mt-1 text-sm text-slate-500">
              {search
                ? 'Tente buscar por outro nome, e-mail ou telefone.'
                : 'Cadastre um novo proprietário para começar.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Proprietário</th>
                  <th className="px-5 py-3 font-semibold">E-mail</th>
                  <th className="px-5 py-3 font-semibold">Telefone</th>
                  <th className="px-5 py-3 text-right font-semibold">
                    Ações
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredOwners.map((owner) => (
                  <tr key={owner.id} className="transition hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 font-semibold text-blue-600">
                          {owner.name.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {owner.name}
                          </p>
                          <p className="text-xs text-slate-400">
                            ID #{owner.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      <span className="inline-flex items-center gap-2">
                        <Mail size={15} className="text-slate-400" />
                        {owner.email || 'Não informado'}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      <span className="inline-flex items-center gap-2">
                        <Phone size={15} className="text-slate-400" />
                        {owner.phone}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(owner)}
                          title="Editar proprietário"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(owner)}
                          title="Excluir proprietário"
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

        {!isLoading && !isError && total > 0 && (
          <div className="flex flex-col gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2 text-sm text-slate-500 sm:flex-row sm:items-center sm:gap-4">
              <span>
                Mostrando <strong className="text-slate-700">{firstItem}</strong>
                {' '}a <strong className="text-slate-700">{lastItem}</strong>
                {' '}de <strong className="text-slate-700">{total}</strong>
              </span>

              <div className="flex items-center gap-2">
                <label htmlFor="owners-limit">Por página:</label>

                <select
                  id="owners-limit"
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
                  {editingOwner ? 'Editar proprietário' : 'Novo proprietário'}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Preencha os dados do proprietário.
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
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Nome completo
                </label>

                <input
                  required
                  minLength={2}
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="Nome do proprietário"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  E-mail
                </label>

                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(event) =>
                    setForm({ ...form, email: event.target.value })
                  }
                  placeholder="email@exemplo.com"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Telefone
                </label>

                <input
                  required
                  value={form.phone}
                  onChange={(event) =>
                    setForm({ ...form, phone: event.target.value })
                  }
                  placeholder="(92) 99999-9999"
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
                  disabled={saveMutation.isPending}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saveMutation.isPending
                    ? 'Salvando...'
                    : editingOwner
                      ? 'Salvar alterações'
                      : 'Cadastrar proprietário'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default OwnersPage
