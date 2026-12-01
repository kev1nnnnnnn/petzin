
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  PawPrint,
  House,
  CalendarDays,
} from 'lucide-react'

const menuItems = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Proprietários', path: '/owners', icon: Users },
  { label: 'Animais', path: '/pets', icon: PawPrint },
  { label: 'Canis', path: '/kennels', icon: House },
  { label: 'Reservas', path: '/reservations', icon: CalendarDays },
]

function Sidebar() {
  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
          <PawPrint size={25} />
        </div>

        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            PetzIn
          </h2>
          <span className="text-xs text-slate-500">
            Pet Hotel Manager
          </span>
        </div>
      </div>

      <div className="px-4 pt-7">
        <span className="px-3 text-[11px] font-semibold tracking-wider text-slate-400">
          MENU PRINCIPAL
        </span>

        <nav className="mt-3 flex flex-col gap-1">
          {menuItems.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <Icon size={19} strokeWidth={1.8} />
                {item.label}
              </NavLink>
            )
          })}
        </nav>
      </div>

      <div className="mt-auto border-t border-slate-100 p-4">
        <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
            A
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-800">
              Administrador
            </p>
            <p className="text-xs text-slate-500">
              Gestão PetzIn
            </p>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
