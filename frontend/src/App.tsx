import { Navigate, Route, Routes } from 'react-router-dom'

import AppLayout from './components/layout/AppLayout'

import DashboardPage from './pages/DashboardPage'
import OwnersPage from './pages/OwnersPage'
import PetsPage from './pages/PetsPage'
import KennelsPage from './pages/KennelsPage'
import ReservationsPage from './pages/ReservationsPage'
import ReservationDetailsPage from './pages/ReservationDetailsPage'

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />

        <Route path="owners" element={<OwnersPage />} />
        <Route path="pets" element={<PetsPage />} />
        <Route path="kennels" element={<KennelsPage />} />

        {/* Gestão de reservas */}
        <Route path="reservations" element={<ReservationsPage />} />
        <Route path="reservations/:id" element={<ReservationDetailsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App