
import { useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { toast } from 'sonner'
import {
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Dog,
  FileText,
  LoaderCircle,
  Plus,
  Search,
  X,
  XCircle,
  ArrowRight,
  LogIn,
  LogOut,
  Eye,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import { reservationService } from '@/services/reservationService'
import type {
  Reservation,
  ReservationStatus,
  CreateReservationData,
} from '@/services/reservationService'
import { ownersService } from '@/services/ownerService'
import { petService } from '@/services/petService'

interface Owner {
  id: number
  name: string
  phone: string
  email?: string | null
}

interface Pet {
  id: number
  ownerId: number
  name: string
  species: string
  breed?: string | null
}

interface ReservationPet {
  id: number
  petId: number
  kennelId: number
  pet?: Pet
  kennel?: {
    id: number
    number: string
  }
}

interface ReservationDetails extends Reservation {
  owner?: Owner
  reservationPets?: ReservationPet[]
}

interface ApiError {
  message?: string
}

type FilterStatus = 'all' | ReservationStatus

function extractList<T>(response: unknown): T[] {
  if (Array.isArray(response)) {
    return response as T[]
  }

  if (!response || typeof response !== 'object') {
    return []
  }

  const result = response as {
    data?: unknown
  }

  if (Array.isArray(result.data)) {
    return result.data as T[]
  }

  if (
    result.data &&
    typeof result.data === 'object' &&
    'data' in result.data &&
    Array.isArray(result.data.data)
  ) {
    return result.data.data as T[]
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

function formatDate(date: string) {
  if (!date) return '-'

  const [year, month, day] = date.slice(0, 10).split('-')

  return `${day}/${month}/${year}`
}

function formatCurrency(value: string | number) {
  return Number(value).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

function getStatusLabel(status: ReservationStatus) {
  const labels: Record<ReservationStatus, string> = {
    confirmed: 'Confirmada',
    checked_in: 'Hospedado',
    checked_out: 'Finalizada',
    cancelled: 'Cancelada',
  }

  return labels[status]
}

function getStatusStyle(status: ReservationStatus) {
  const styles: Record<ReservationStatus, string> = {
    confirmed: 'bg-blue-50 text-blue-700 border-blue-100',
    checked_in: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    checked_out: 'bg-slate-100 text-slate-600 border-slate-200',
    cancelled: 'bg-red-50 text-red-700 border-red-100',
  }

  return styles[status]
}

function StatCard({
  title,
  value,
  description,
  icon,
  iconClass,
}: {
  title: string
  value: number
  description: string
  icon: ReactNode
  iconClass: string
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClass}`}
        >
          {icon}
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400">{description}</p>
    </div>
  )
}

function ReservationsPage() {
  const queryClient = useQueryClient()

  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')
  const [isModalOpen, setIsModalOpen] = useState(false)

  const [ownerId, setOwnerId] = useState('')
  const [selectedPets, setSelectedPets] = useState<number[]>([])
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')

  // Busca as reservas da página atual.
  const {
    data: reservationsResponse,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['reservations', page, limit],
    queryFn: () => reservationService.getAll(page, limit),
  })

  const reservations: ReservationDetails[] =
    (reservationsResponse?.data ?? []) as ReservationDetails[]

  const pagination = reservationsResponse?.meta

  const { data: owners = [] } = useQuery({
    queryKey: ['owners'],
    queryFn: async () => {
      const response = await ownersService.getAll()
      return extractList<Owner>(response)
    },
  })

  const { data: pets = [] } = useQuery({
    queryKey: ['pets'],
    queryFn: async () => {
      const response = await petService.getAll()
      return extractList<Pet>(response)
    },
  })

  const createMutation = useMutation({
    mutationFn: (data: CreateReservationData) =>
      reservationService.create(data),

    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['reservations'] })
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] })

      setPage(1)
      resetForm()

      toast.success('Reserva cadastrada com sucesso!')
    },

    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          'Não foi possível cadastrar a reserva. Verifique os dados e a disponibilidade dos canis.'
        )
      )
    },
  })

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: number
      status: ReservationStatus
    }) => reservationService.updateStatus(id, status),

    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['reservations'] })
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] })

      const messages: Record<ReservationStatus, string> = {
        confirmed: 'Reserva confirmada com sucesso!',
        checked_in: 'Check-in realizado com sucesso!',
        checked_out: 'Check-out realizado com sucesso!',
        cancelled: 'Reserva cancelada com sucesso!',
      }

      toast.success(messages[variables.status])
    },

    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          'Não foi possível atualizar o status da reserva.'
        )
      )
    },
  })

  function resetForm() {
    setIsModalOpen(false)
    setOwnerId('')
    setSelectedPets([])
    setCheckIn('')
    setCheckOut('')
  }

  function handleOwnerChange(value: string) {
    setOwnerId(value)
    setSelectedPets([])
  }

  function togglePet(petId: number) {
    setSelectedPets((current) =>
      current.includes(petId)
        ? current.filter((id) => id !== petId)
        : [...current, petId]
    )
  }

  function handleCreateReservation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!ownerId || selectedPets.length === 0 || !checkIn || !checkOut) {
      toast.warning('Preencha todos os campos para continuar.')
      return
    }

    if (checkOut <= checkIn) {
      toast.warning('A data de check-out deve ser posterior ao check-in.')
      return
    }

    createMutation.mutate({
      ownerId: Number(ownerId),
      petIds: selectedPets,
      checkIn,
      checkOut,
    })
  }

  const ownerPets = pets.filter(
    (pet) => pet.ownerId === Number(ownerId)
  )

  // Aplica a busca e o filtro sobre os registros da página atual.
  const filteredReservations = useMemo(() => {
    return reservations.filter((reservation) => {
      const ownerName = reservation.owner?.name ?? ''

      const petNames =
        reservation.reservationPets
          ?.map((item) => item.pet?.name ?? '')
          .join(' ') ?? ''

      const searchText = search.trim().toLowerCase()

      const matchesSearch =
        String(reservation.id).includes(searchText) ||
        ownerName.toLowerCase().includes(searchText) ||
        petNames.toLowerCase().includes(searchText)

      const matchesStatus =
        filterStatus === 'all' || reservation.status === filterStatus

      return matchesSearch && matchesStatus
    })
  }, [reservations, search, filterStatus])

  const stats = useMemo(
    () => ({
      confirmed: reservations.filter(
        (item) => item.status === 'confirmed'
      ).length,
      checkedIn: reservations.filter(
        (item) => item.status === 'checked_in'
      ).length,
      checkedOut: reservations.filter(
        (item) => item.status === 'checked_out'
      ).length,
      cancelled: reservations.filter(
        (item) => item.status === 'cancelled'
      ).length,
    }),
    [reservations]
  )

  function handleStatusChange(
    reservation: ReservationDetails,
    status: ReservationStatus
  ) {
    const messages: Partial<Record<ReservationStatus, string>> = {
      checked_in: 'Deseja confirmar o check-in desta reserva?',
      checked_out: 'Deseja confirmar o check-out desta reserva?',
      cancelled: 'Deseja cancelar esta reserva?',
    }

    const message = messages[status]

    if (!message || !window.confirm(message)) {
      return
    }

    statusMutation.mutate({
      id: reservation.id,
      status,
    })
  }

  const totalReservations = pagination?.total ?? 0
  const lastPage = pagination?.lastPage ?? 1

  const firstItem =
    reservations.length > 0 ? (page - 1) * limit + 1 : 0

  const lastItem = Math.min(page * limit, totalReservations)

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>Gestão</span>
            <ChevronDown size={14} className="-rotate-90" />
            <span className="font-medium text-blue-600">Reservas</span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Reservas
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Gerencie hospedagens, check-ins e check-outs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Nova reserva
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Confirmadas"
          value={stats.confirmed}
          description="Aguardando check-in"
          icon={<CalendarDays size={20} />}
          iconClass="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Hospedados"
          value={stats.checkedIn}
          description="Animais no hotel"
          icon={<Dog size={20} />}
          iconClass="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          title="Finalizadas"
          value={stats.checkedOut}
          description="Check-out realizado"
          icon={<CheckCircle2 size={20} />}
          iconClass="bg-slate-100 text-slate-600"
        />

        <StatCard
          title="Canceladas"
          value={stats.cancelled}
          description="Reservas canceladas"
          icon={<XCircle size={20} />}
          iconClass="bg-red-50 text-red-600"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Todas as reservas
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Consulte e gerencie as hospedagens cadastradas.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value)
                  setPage(1)
                }}
                placeholder="Buscar reserva..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-60"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(event) => {
                setFilterStatus(event.target.value as FilterStatus)
                setPage(1)
              }}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">Todos os status</option>
              <option value="confirmed">Confirmadas</option>
              <option value="checked_in">Hospedados</option>
              <option value="checked_out">Finalizadas</option>
              <option value="cancelled">Canceladas</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
            <LoaderCircle size={20} className="animate-spin text-blue-600" />
            Carregando reservas...
          </div>
        ) : isError ? (
          <div className="py-16 text-center">
            <XCircle className="mx-auto text-red-500" size={30} />
            <p className="mt-3 font-medium text-slate-800">
              Não foi possível carregar as reservas.
            </p>
            <button
              type="button"
              onClick={() =>
                void queryClient.invalidateQueries({
                  queryKey: ['reservations'],
                })
              }
              className="mt-3 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Tentar novamente
            </button>
          </div>
        ) : filteredReservations.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <FileText size={25} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-900">
              Nenhuma reserva encontrada
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Cadastre uma reserva ou ajuste os filtros da pesquisa.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Reserva</th>
                    <th className="px-5 py-4 font-semibold">Proprietário</th>
                    <th className="px-5 py-4 font-semibold">Animais</th>
                    <th className="px-5 py-4 font-semibold">Período</th>
                    <th className="px-5 py-4 font-semibold">Valor</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Ações
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredReservations.map((reservation) => {
                    const reservationPets =
                      reservation.reservationPets ?? []

                    return (
                      <tr
                        key={reservation.id}
                        className="transition hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-4">
                          <span className="font-semibold text-slate-900">
                            #{String(reservation.id).padStart(4, '0')}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-medium text-slate-800">
                            {reservation.owner?.name ??
                              `Proprietário #${reservation.ownerId}`}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {reservation.owner?.phone ??
                              'Contato não informado'}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex flex-col gap-1">
                            {reservationPets.map((item) => (
                              <span
                                key={item.id}
                                className="inline-flex items-center gap-1.5 text-sm text-slate-700"
                              >
                                <Dog size={14} className="text-slate-400" />
                                {item.pet?.name ?? `Animal #${item.petId}`}
                              </span>
                            ))}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5 text-sm text-slate-700">
                            <CalendarDays
                              size={14}
                              className="text-slate-400"
                            />
                            {formatDate(reservation.checkIn)}
                          </div>

                          <p className="mt-1 pl-5 text-xs text-slate-500">
                            até {formatDate(reservation.checkOut)}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span className="font-semibold text-slate-800">
                            {formatCurrency(reservation.totalAmount)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusStyle(reservation.status)}`}
                          >
                            {getStatusLabel(reservation.status)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              to={`/reservations/${reservation.id}`}
                              title="Visualizar detalhes"
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                            >
                              <Eye size={17} />
                            </Link>

                            {reservation.status === 'confirmed' && (
                              <>
                                <button
                                  type="button"
                                  disabled={statusMutation.isPending}
                                  onClick={() =>
                                    handleStatusChange(
                                      reservation,
                                      'checked_in'
                                    )
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                                >
                                  <LogIn size={15} />
                                  Check-in
                                </button>

                                <button
                                  type="button"
                                  disabled={statusMutation.isPending}
                                  onClick={() =>
                                    handleStatusChange(
                                      reservation,
                                      'cancelled'
                                    )
                                  }
                                  title="Cancelar reserva"
                                  className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                >
                                  <X size={17} />
                                </button>
                              </>
                            )}

                            {reservation.status === 'checked_in' && (
                              <button
                                type="button"
                                disabled={statusMutation.isPending}
                                onClick={() =>
                                  handleStatusChange(
                                    reservation,
                                    'checked_out'
                                  )
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
                              >
                                <LogOut size={15} />
                                Check-out
                              </button>
                            )}

                            {reservation.status === 'checked_out' && (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                                <Check size={15} />
                                Concluída
                              </span>
                            )}

                            {reservation.status === 'cancelled' && (
                              <span className="text-xs font-medium text-red-400">
                                Cancelada
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-1">
                <p className="text-sm text-slate-600">
                  Exibindo{' '}
                  <span className="font-semibold text-slate-900">
                    {firstItem} - {lastItem}
                  </span>
                  {' '}de{' '}
                  <span className="font-semibold text-slate-900">
                    {totalReservations}
                  </span>
                  {' '}reservas
                </p>

                <p className="text-xs text-slate-400">
                  Página {pagination?.currentPage ?? page} de {lastPage}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-500">
                    Por página:
                  </span>

                  <select
                    value={limit}
                    onChange={(event) => {
                      setLimit(Number(event.target.value))
                      setPage(1)
                    }}
                    className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1 || isLoading}
                    onClick={() =>
                      setPage((current) => Math.max(1, current - 1))
                    }
                    className="flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                    Anterior
                  </button>

                  <button
                    type="button"
                    disabled={page >= lastPage || isLoading}
                    onClick={() =>
                      setPage((current) =>
                        Math.min(lastPage, current + 1)
                      )
                    }
                    className="flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Próxima
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Nova reserva
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Preencha os dados da hospedagem.
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateReservation}>
              <div className="max-h-[65vh] space-y-5 overflow-y-auto p-6">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Proprietário
                  </label>

                  <select
                    required
                    value={ownerId}
                    onChange={(event) =>
                      handleOwnerChange(event.target.value)
                    }
                    className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">Selecione um proprietário</option>
                    {owners.map((owner) => (
                      <option key={owner.id} value={owner.id}>
                        {owner.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Animais
                  </label>

                  {!ownerId ? (
                    <div className="rounded-lg border border-dashed border-slate-200 p-5 text-center text-sm text-slate-400">
                      Selecione um proprietário primeiro.
                    </div>
                  ) : ownerPets.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-200 p-5 text-center text-sm text-slate-400">
                      Este proprietário não possui animais cadastrados.
                    </div>
                  ) : (
                    <div className="max-h-48 space-y-2 overflow-y-auto rounded-lg border border-slate-200 p-3">
                      {ownerPets.map((pet) => (
                        <label
                          key={pet.id}
                          className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition ${
                            selectedPets.includes(pet.id)
                              ? 'border-blue-200 bg-blue-50'
                              : 'border-transparent hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedPets.includes(pet.id)}
                            onChange={() => togglePet(pet.id)}
                            className="h-4 w-4 accent-blue-600"
                          />

                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
                            <Dog size={18} />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              {pet.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {pet.species}
                              {pet.breed ? ` • ${pet.breed}` : ''}
                            </p>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}

                  <p className="mt-2 text-xs text-slate-400">
                    Selecione um ou mais animais para a hospedagem.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Check-in
                    </label>

                    <input
                      type="date"
                      required
                      value={checkIn}
                      onChange={(event) => setCheckIn(event.target.value)}
                      className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Check-out
                    </label>

                    <input
                      type="date"
                      required
                      min={checkIn || undefined}
                      value={checkOut}
                      onChange={(event) => setCheckOut(event.target.value)}
                      className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                {checkIn && checkOut && checkOut > checkIn && (
                  <div className="flex items-center gap-3 rounded-lg bg-blue-50 p-4 text-sm text-blue-800">
                    <Clock size={19} className="shrink-0" />
                    <div>
                      <p className="font-semibold">Período selecionado</p>
                      <p className="mt-0.5 text-blue-700">
                        {Math.round(
                          (new Date(`${checkOut}T00:00:00`).getTime() -
                            new Date(`${checkIn}T00:00:00`).getTime()) /
                            86400000
                        )}{' '}
                        diária(s). O valor final será calculado pelo servidor.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {createMutation.isPending ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <ArrowRight size={17} />
                  )}

                  {createMutation.isPending
                    ? 'Cadastrando...'
                    : 'Cadastrar reserva'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default ReservationsPage
