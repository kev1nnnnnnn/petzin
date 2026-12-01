
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Dog,
  Home,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  UserRound,
  XCircle,
} from 'lucide-react'

import {
  reservationService,
  type ReservationStatus,
} from '@/services/reservationService'

interface Owner {
  id: number
  name: string
  phone: string
  email: string | null
}

interface Pet {
  id: number
  name: string
  species: string
  breed: string | null
}

interface Kennel {
  id: number
  number: string
}

interface ReservationPet {
  id: number
  petId: number
  kennelId: number
  pet: Pet
  kennel: Kennel
}

interface ReservationDetails {
  id: number
  ownerId: number
  owner: Owner
  reservationPets: ReservationPet[]
  checkIn: string
  checkOut: string
  dailyRate: string
  totalAmount: string
  status: ReservationStatus
  createdAt: string
  updatedAt?: string
}

const statusLabels: Record<ReservationStatus, string> = {
  confirmed: 'Confirmada',
  checked_in: 'Hospedado',
  checked_out: 'Finalizada',
  cancelled: 'Cancelada',
}

const statusStyles: Record<ReservationStatus, string> = {
  confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  checked_in: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  checked_out: 'bg-slate-100 text-slate-600 border-slate-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
}

function formatCurrency(value: string | number) {
  return Number(value).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

function formatDate(value: string) {
  if (!value) return '-'

  const datePart = value.substring(0, 10)
  const [year, month, day] = datePart.split('-').map(Number)

  if (!year || !month || !day) return '-'

  return new Date(year, month - 1, day).toLocaleDateString('pt-BR')
}

function calculateNights(checkIn: string, checkOut: string) {
  const start = new Date(`${checkIn.substring(0, 10)}T00:00:00`)
  const end = new Date(`${checkOut.substring(0, 10)}T00:00:00`)

  const difference = end.getTime() - start.getTime()

  return Math.max(0, Math.round(difference / 86400000))
}

function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof CalendarDays
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        <Icon size={19} />
      </div>

      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-1 font-medium text-slate-800">{value}</p>
      </div>
    </div>
  )
}

function ReservationDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const reservationId = Number(id)

  const {
    data: reservation,
    isLoading,
    isError,
  } = useQuery<ReservationDetails, Error>({
    queryKey: ['reservation', reservationId],
    queryFn: async (): Promise<ReservationDetails> => {
      const response = await reservationService.getById(reservationId)

      return response as unknown as ReservationDetails
    },
    enabled: Number.isInteger(reservationId) && reservationId > 0,
  })

  const statusMutation = useMutation<
    unknown,
    Error,
    ReservationStatus
  >({
    mutationFn: (status) =>
      reservationService.updateStatus(reservationId, status),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['reservation', reservationId],
        }),
        queryClient.invalidateQueries({
          queryKey: ['reservations'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['dashboard'],
        }),
      ])
    },
  })

  function handleStatusChange(status: ReservationStatus) {
    const messages: Record<ReservationStatus, string> = {
      confirmed: 'Deseja confirmar esta reserva?',
      checked_in: 'Deseja realizar o check-in desta reserva?',
      checked_out: 'Deseja finalizar esta hospedagem?',
      cancelled: 'Tem certeza que deseja cancelar esta reserva?',
    }

    if (!window.confirm(messages[status])) return

    statusMutation.mutate(status)
  }

  if (!Number.isInteger(reservationId) || reservationId <= 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <XCircle className="mx-auto mb-3 text-red-500" size={36} />

        <h2 className="text-lg font-semibold text-slate-800">
          Reserva inválida
        </h2>

        <Link
          to="/reservations"
          className="mt-4 inline-flex text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          Voltar para reservas
        </Link>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <LoaderCircle className="animate-spin text-blue-600" size={36} />
      </div>
    )
  }

  if (isError || !reservation) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <XCircle className="mx-auto mb-3 text-red-500" size={36} />

        <h2 className="text-lg font-semibold text-slate-800">
          Não foi possível carregar a reserva
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Verifique sua conexão ou tente novamente.
        </p>

        <button
          type="button"
          onClick={() => navigate('/reservations')}
          className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Voltar para reservas
        </button>
      </div>
    )
  }

  const nights = calculateNights(
    reservation.checkIn,
    reservation.checkOut
  )

  const pets = reservation.reservationPets ?? []

  const canCheckIn = reservation.status === 'confirmed'
  const canCheckOut = reservation.status === 'checked_in'
  const canCancel = reservation.status === 'confirmed'

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div>
        <Link
          to="/reservations"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Voltar para reservas
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">
                Reserva #{reservation.id}
              </h1>

              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[reservation.status]}`}
              >
                {statusLabels[reservation.status]}
              </span>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Criada em {formatDate(reservation.createdAt)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {canCheckIn && (
              <button
                type="button"
                onClick={() => handleStatusChange('checked_in')}
                disabled={statusMutation.isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                <CheckCircle2 size={17} />
                Fazer check-in
              </button>
            )}

            {canCheckOut && (
              <button
                type="button"
                onClick={() => handleStatusChange('checked_out')}
                disabled={statusMutation.isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                <CheckCircle2 size={17} />
                Fazer check-out
              </button>
            )}

            {canCancel && (
              <button
                type="button"
                onClick={() => handleStatusChange('cancelled')}
                disabled={statusMutation.isPending}
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                <XCircle size={17} />
                Cancelar reserva
              </button>
            )}
          </div>
        </div>
      </div>

      {statusMutation.isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Não foi possível atualizar o status da reserva. Tente novamente.
        </div>
      )}

      {statusMutation.isSuccess && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          Status da reserva atualizado com sucesso.
        </div>
      )}

      {/* Resumo do período e financeiro */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <CalendarDays size={20} />
            </div>
            <p className="text-sm font-medium text-slate-500">Check-in</p>
          </div>

          <p className="mt-4 text-xl font-bold text-slate-900">
            {formatDate(reservation.checkIn)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <CalendarDays size={20} />
            </div>
            <p className="text-sm font-medium text-slate-500">Check-out</p>
          </div>

          <p className="mt-4 text-xl font-bold text-slate-900">
            {formatDate(reservation.checkOut)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Clock size={20} />
            </div>
            <p className="text-sm font-medium text-slate-500">Duração</p>
          </div>

          <p className="mt-4 text-xl font-bold text-slate-900">
            {nights} {nights === 1 ? 'diária' : 'diárias'}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-blue-600">
              <Home size={20} />
            </div>
            <p className="text-sm font-medium text-blue-700">Valor total</p>
          </div>

          <p className="mt-4 text-xl font-bold text-blue-700">
            {formatCurrency(reservation.totalAmount)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {/* Proprietário */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <UserRound size={20} />
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Proprietário
                </h2>
                <p className="text-sm text-slate-500">
                  Responsável pela reserva
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Nome completo
                </p>
                <p className="mt-1 font-semibold text-slate-800">
                  {reservation.owner?.name ?? 'Não informado'}
                </p>
              </div>

              <InfoItem
                icon={Phone}
                label="Telefone"
                value={reservation.owner?.phone ?? 'Não informado'}
              />

              <InfoItem
                icon={Mail}
                label="E-mail"
                value={reservation.owner?.email ?? 'Não informado'}
              />
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <Link
                to="/owners"
                className="text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                Ver proprietários
              </Link>
            </div>
          </section>

          {/* Animais */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Dog size={20} />
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Animais hospedados
                </h2>
                <p className="text-sm text-slate-500">
                  {pets.length} {pets.length === 1 ? 'animal' : 'animais'} nesta reserva
                </p>
              </div>
            </div>

            {pets.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                Nenhum animal encontrado nesta reserva.
              </p>
            ) : (
              <div className="space-y-3">
                {pets.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-blue-600">
                        <Dog size={22} />
                      </div>

                      <div>
                        <p className="font-semibold text-slate-800">
                          {item.pet?.name ?? 'Animal não informado'}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {item.pet?.species ?? 'Espécie não informada'}
                          {item.pet?.breed ? ` • ${item.pet.breed}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <MapPin size={16} className="text-blue-600" />
                      <span>
                        Canil {item.kennel?.number ?? 'Não informado'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Resumo financeiro */}
        <div>
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-semibold text-slate-900">
              Resumo financeiro
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Valores desta hospedagem
            </p>

            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-slate-500">Valor da diária</span>
                <span className="font-medium text-slate-800">
                  {formatCurrency(reservation.dailyRate)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-slate-500">Quantidade de diárias</span>
                <span className="font-medium text-slate-800">
                  {nights}
                </span>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold text-slate-800">
                    Total
                  </span>
                  <span className="text-xl font-bold text-blue-600">
                    {formatCurrency(reservation.totalAmount)}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Status */}
          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-semibold text-slate-900">
              Situação da reserva
            </h2>

            <div className="mt-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <CheckCircle2 size={20} />
              </div>

              <div>
                <p className="font-medium text-slate-800">
                  {statusLabels[reservation.status]}
                </p>
                <p className="text-xs text-slate-500">Status atual</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default ReservationDetailsPage
