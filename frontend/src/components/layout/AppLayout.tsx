
import { Outlet, useLocation } from 'react-router-dom'
import { Bell, PawPrint } from 'lucide-react'

import Sidebar from './Sidebar'

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/owners': 'Proprietários',
  '/pets': 'Animais',
  '/kennels': 'Canis',
  '/reservations': 'Reservas',
}

function AppLayout() {
  const location = useLocation()
  const pageTitle = pageTitles[location.pathname] ?? 'PetzIn'

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Cabeçalho da página */}
        <header className="flex h-[72px] items-center justify-between border-b border-slate-200 bg-white px-8">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              {pageTitle}
            </h1>

            <p className="text-xs text-slate-500">
              Gerenciamento do hotel para pets
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              className="relative rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              aria-label="Notificações"
            >
              <Bell size={20} />
            </button>

            <div className="hidden h-8 w-px bg-slate-200 sm:block" />

            <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <PawPrint size={18} className="text-blue-600" />
              <span>PetzIn</span>
            </div>
          </div>
        </header>

        {/* Conteúdo das páginas */}
        <main className="flex-1 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppLayout
