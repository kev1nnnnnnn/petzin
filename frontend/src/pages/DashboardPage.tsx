
import { useQuery } from '@tanstack/react-query'
import {
  Users,
  PawPrint,
  House,
  CalendarCheck,
  CalendarDays,
  LogIn,
  LogOut,
  TrendingUp,
  Clock,
  RefreshCw,
  DollarSign,
} from 'lucide-react'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import { ownersService } from '../services/ownerService'
import { petService } from '../services/petService'
import { kennelService } from '../services/kennelService'
import {
  reservationService,
  type Reservation,
} from '../services/reservationService'

interface Owner {
  id: number
  name: string
  phone: string
  email: string | null
}

interface Pet {
  id: number
  ownerId: number
  name: string
  species: string
  breed: string | null
}

interface Kennel {
  id: number
  number: string
  isActive: boolean
}

interface ReservationPet {
  id: number
  reservationId: number
  petId: number
  kennelId: number
  pet?: Pet | null
  kennel?: Kennel | null
}

interface DashboardReservation extends Reservation {
  owner?: Owner | null
  reservationPets?: ReservationPet[]
}

interface DashboardData {
  owners: Owner[]
  pets: Pet[]
  kennels: Kennel[]
  reservations: DashboardReservation[]
}

// Extrai a lista mesmo quando a API retorna os dados dentro de "data".
function extractList<T>(response: unknown): T[] {
  let current = response

  for (let i = 0; i < 3; i++) {
    if (Array.isArray(current)) {
      return current as T[]
    }

    if (
      typeof current === 'object' &&
      current !== null &&
      'data' in current
    ) {
      current = (current as { data: unknown }).data
      continue
    }

    break
  }

  return []
}

function getLocalDate(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function formatDate(value: string) {
  if (!value) return '-'

  const date = new Date(`${value.slice(0, 10)}T00:00:00`)

  return new Intl.DateTimeFormat('pt-BR').format(date)
}

function formatCurrency(value: string | number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(value) || 0)
}

function getStatusLabel(status: Reservation['status']) {
  const labels: Record<string, string> = {
    confirmed: 'Confirmada',
    checked_in: 'Hospedado',
    checked_out: 'Finalizada',
    cancelled: 'Cancelada',
  }

  return labels[status] ?? status
}

function getStatusClass(status: Reservation['status']) {
  const styles: Record<string, string> = {
    confirmed: 'bg-blue-50 text-blue-700',
    checked_in: 'bg-emerald-50 text-emerald-700',
    checked_out: 'bg-slate-100 text-slate-600',
    cancelled: 'bg-red-50 text-red-700',
  }

  return styles[status] ?? 'bg-slate-100 text-slate-600'
}

function DashboardPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['dashboard'],

    queryFn: async (): Promise<DashboardData> => {
      const [
        ownersResponse,
        petsResponse,
        kennelsResponse,
        reservationsResponse,
      ] = await Promise.all([
        ownersService.getAll(),
        petService.getAll(),
        kennelService.getAll(),
        reservationService.getAll(),
      ])

      return {
        owners: extractList<Owner>(ownersResponse),
        pets: extractList<Pet>(petsResponse),
        kennels: extractList<Kennel>(kennelsResponse),
        reservations: extractList<DashboardReservation>(
          reservationsResponse
        ),
      }
    },
  })

  const owners = data?.owners ?? []
  const pets = data?.pets ?? []
  const kennels = data?.kennels ?? []
  const reservations = data?.reservations ?? []

  const today = getLocalDate()

  const activeReservations = reservations.filter(
    (reservation) =>
      reservation.status === 'confirmed' ||
      reservation.status === 'checked_in'
  )

  const activeKennels = kennels.filter((kennel) => kennel.isActive)
  const inactiveKennels = kennels.length - activeKennels.length

  // Considera ocupados somente os canis vinculados a reservas vigentes hoje.
  const occupiedKennelIds = new Set(
    activeReservations
      .filter(
        (reservation) =>
          reservation.checkIn.slice(0, 10) <= today &&
          reservation.checkOut.slice(0, 10) > today
      )
      .flatMap((reservation) =>
        (reservation.reservationPets ?? []).map(
          (reservationPet) => reservationPet.kennelId
        )
      )
  )

  const occupiedKennels = activeKennels.filter((kennel) =>
    occupiedKennelIds.has(kennel.id)
  )

  const availableKennels = activeKennels.length - occupiedKennels.length

  const occupancyPercentage =
    activeKennels.length > 0
      ? Math.round((occupiedKennels.length / activeKennels.length) * 100)
      : 0

  const checkInsToday = reservations.filter(
    (reservation) =>
      reservation.checkIn?.slice(0, 10) === today &&
      reservation.status === 'confirmed'
  )

  const checkOutsToday = reservations.filter(
    (reservation) =>
      reservation.checkOut?.slice(0, 10) === today &&
      reservation.status === 'checked_in'
  )

  const activeReservationsValue = activeReservations.reduce(
    (total, reservation) =>
      total + Number(reservation.totalAmount || 0),
    0
  )

  const recentReservations = [...reservations]
    .sort((a, b) => {
      return (
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
      )
    })
    .slice(0, 5)

  const chartData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))

    const dateKey = getLocalDate(date)

    const total = reservations.filter(
      (reservation) =>
        reservation.checkIn?.slice(0, 10) === dateKey
    ).length

    return {
      date: new Intl.DateTimeFormat('pt-BR', {
        weekday: 'short',
        day: '2-digit',
      }).format(date),
      reservas: total,
    }
  })

  const stats = [
    {
      title: 'Proprietários',
      value: owners.length,
      description: 'Total de cadastrados',
      icon: Users,
      color: 'text-blue-600',
      background: 'bg-blue-50',
    },
    {
      title: 'Animais',
      value: pets.length,
      description: 'Total de cadastrados',
      icon: PawPrint,
      color: 'text-violet-600',
      background: 'bg-violet-50',
    },
    {
      title: 'Canis ativos',
      value: activeKennels.length,
      description: `${availableKennels} disponíveis hoje`,
      icon: House,
      color: 'text-cyan-600',
      background: 'bg-cyan-50',
    },
    {
      title: 'Reservas ativas',
      value: activeReservations.length,
      description: 'Confirmadas e hospedagens',
      icon: CalendarCheck,
      color: 'text-emerald-600',
      background: 'bg-emerald-50',
    },
  ]

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <RefreshCw className="animate-spin text-blue-600" size={30} />
        <p className="text-sm text-slate-500">
          Carregando informações do dashboard...
        </p>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <div className="rounded-full bg-red-50 p-4 text-red-600">
          <RefreshCw size={28} />
        </div>

        <div className="text-center">
          <h2 className="font-semibold text-slate-800">
            Não foi possível carregar os dados
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Verifique sua conexão com a API e tente novamente.
          </p>
        </div>

        <button
          onClick={() => refetch()}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          Tentar novamente
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Apresentação */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Visão geral
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Acompanhe as atividades e os indicadores do seu hotel.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-500">
          <CalendarDays size={17} />

          {new Intl.DateTimeFormat('pt-BR', {
            dateStyle: 'full',
          }).format(new Date())}
        </div>
      </section>

      {/* Indicadores */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">
                  {stat.title}
                </span>

                <div className={`rounded-xl p-3 ${stat.background}`}>
                  <Icon size={21} className={stat.color} />
                </div>
              </div>

              <h3 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
                {stat.value}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                {stat.description}
              </p>
            </div>
          )
        })}
      </section>

      {/* Ocupação dos canis */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-semibold text-slate-900">
                Ocupação dos canis
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Situação dos canis ativos considerando as hospedagens de hoje.
              </p>
            </div>

            <span className="text-2xl font-bold text-blue-600">
              {occupancyPercentage}%
            </span>
          </div>

          <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{ width: `${occupancyPercentage}%` }}
            />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <p className="text-sm text-slate-500">Ocupados</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {occupiedKennels.length}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Disponíveis</p>
              <p className="mt-1 text-2xl font-bold text-emerald-600">
                {availableKennels}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Inativos</p>
              <p className="mt-1 text-2xl font-bold text-slate-500">
                {inactiveKennels}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Valor das reservas ativas
              </p>

              <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
                {formatCurrency(activeReservationsValue)}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-3">
              <DollarSign size={22} className="text-blue-600" />
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-500">
            Soma dos valores das reservas confirmadas e hospedagens em andamento.
          </p>
        </div>
      </section>

      {/* Movimentações do dia */}
      <section>
        <h3 className="mb-4 text-lg font-semibold text-slate-900">
          Movimentações de hoje
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="rounded-xl bg-blue-50 p-3">
              <LogIn size={24} className="text-blue-600" />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Check-ins previstos
              </p>

              <p className="mt-1 text-2xl font-bold text-slate-900">
                {checkInsToday.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="rounded-xl bg-violet-50 p-3">
              <LogOut size={24} className="text-violet-600" />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Check-outs previstos
              </p>

              <p className="mt-1 text-2xl font-bold text-slate-900">
                {checkOutsToday.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Gráfico e resumo */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-6">
            <h3 className="font-semibold text-slate-900">
              Reservas recebidas
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Entradas previstas nos últimos sete dias.
            </p>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />

                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                />

                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                />

                <Tooltip
                  cursor={{ fill: '#eff6ff' }}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                  }}
                />

                <Bar
                  dataKey="reservas"
                  name="Reservas"
                  fill="#2563eb"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={42}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-semibold text-slate-900">
            Resumo das reservas
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Situação atual das reservas.
          </p>

          <div className="mt-6 space-y-5">
            {[
              {
                label: 'Confirmadas',
                status: 'confirmed',
                color: 'bg-blue-600',
              },
              {
                label: 'Hospedadas',
                status: 'checked_in',
                color: 'bg-emerald-500',
              },
              {
                label: 'Finalizadas',
                status: 'checked_out',
                color: 'bg-slate-400',
              },
              {
                label: 'Canceladas',
                status: 'cancelled',
                color: 'bg-red-500',
              },
            ].map((item) => (
              <div
                key={item.status}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                  <span className="text-sm text-slate-600">
                    {item.label}
                  </span>
                </div>

                <span className="font-semibold text-slate-900">
                  {
                    reservations.filter(
                      (reservation) => reservation.status === item.status
                    ).length
                  }
                </span>
              </div>
            ))}

            <div className="border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">
                  Total de reservas
                </span>

                <span className="text-xl font-bold text-blue-600">
                  {reservations.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reservas recentes */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold text-slate-900">
              Reservas recentes
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Últimas reservas registradas no sistema.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-500">
            <TrendingUp size={17} />
            {reservations.length} reservas
          </div>
        </div>

        {recentReservations.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <div className="rounded-full bg-blue-50 p-4">
              <CalendarDays size={28} className="text-blue-600" />
            </div>

            <p className="mt-4 font-medium text-slate-800">
              Nenhuma reserva cadastrada
            </p>

            <p className="mt-1 text-sm text-slate-500">
              As novas reservas aparecerão aqui.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Reserva</th>
                  <th className="px-5 py-4 font-semibold">Proprietário</th>
                  <th className="px-5 py-4 font-semibold">Animais</th>
                  <th className="px-5 py-4 font-semibold">Check-in</th>
                  <th className="px-5 py-4 font-semibold">Check-out</th>
                  <th className="px-5 py-4 font-semibold">Valor</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {recentReservations.map((reservation) => {
                  const reservationPets = reservation.reservationPets ?? []

                  const petNames = reservationPets
                    .map((item) => item.pet?.name)
                    .filter((name): name is string => Boolean(name))

                  return (
                    <tr
                      key={reservation.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-800">
                        #{reservation.id}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {reservation.owner?.name ??
                          `Proprietário #${reservation.ownerId}`}
                      </td>

                      <td className="min-w-[180px] px-5 py-4 text-slate-600">
                        {petNames.length > 0 ? (
                          <div>
                            <p className="font-medium text-slate-700">
                              {petNames.join(', ')}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {reservationPets.length}{' '}
                              {reservationPets.length === 1
                                ? 'animal'
                                : 'animais'}
                            </p>
                          </div>
                        ) : (
                          `${reservationPets.length} animais`
                        )}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatDate(reservation.checkIn)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatDate(reservation.checkOut)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-800">
                        {formatCurrency(reservation.totalAmount)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(reservation.status)}`}
                        >
                          {getStatusLabel(reservation.status)}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Clock size={14} />
        Informações atualizadas conforme os dados disponíveis na API.
      </div>
    </div>
  )
}

export default DashboardPage
