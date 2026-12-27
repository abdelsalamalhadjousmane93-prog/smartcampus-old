import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { PublicLayout } from './components/layout/PublicLayout'
import DashboardPage from './pages/app/DashboardPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import AboutPage from './pages/public/AboutPage'
import ContactPage from './pages/public/ContactPage'
import HomePage from './pages/public/HomePage'
import NotFoundPage from './pages/public/NotFoundPage'
import PrivacyPolicyPage from './pages/public/PrivacyPolicyPage'
import TermsPage from './pages/public/TermsPage'
import { LoadingState } from './components/ui/StateMessages'
import { GuestRoute } from './routes/GuestRoute'
import { ProtectedRoute } from './routes/ProtectedRoute'

// Pages of the authenticated spaces are loaded on demand to keep the public bundle small.
const StaffRoomsPage = lazy(() => import('./pages/staff/StaffRoomsPage'))
const StaffBookPage = lazy(() => import('./pages/staff/StaffBookPage'))
const StaffSchedulePage = lazy(() => import('./pages/staff/StaffSchedulePage'))
const StaffBookingsPage = lazy(() => import('./pages/staff/StaffBookingsPage'))
const StudentRoomsPage = lazy(() => import('./pages/student/StudentRoomsPage'))
const StudentRoomDetailPage = lazy(() => import('./pages/student/StudentRoomDetailPage'))
const StudentBookingsPage = lazy(() => import('./pages/student/StudentBookingsPage'))
const AdminRoomsPage = lazy(() => import('./pages/admin/AdminRoomsPage'))
const AdminEquipmentPage = lazy(() => import('./pages/admin/AdminEquipmentPage'))
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'))
const AdminBookingsPage = lazy(() => import('./pages/admin/AdminBookingsPage'))
const AdminSecurityPage = lazy(() => import('./pages/admin/AdminSecurityPage'))
const AdminOccupancyPage = lazy(() => import('./pages/admin/AdminOccupancyPage'))

export default function App() {
  return (
    <Suspense fallback={<LoadingState />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="terms" element={<TermsPage />} />
          <Route element={<GuestRoute />}>
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="app" element={<DashboardPage />} />
            <Route element={<ProtectedRoute roles={['STUDENT']} />}>
              <Route path="app/student/rooms" element={<StudentRoomsPage />} />
              <Route path="app/student/rooms/:id" element={<StudentRoomDetailPage />} />
              <Route path="app/student/bookings" element={<StudentBookingsPage />} />
            </Route>
            <Route element={<ProtectedRoute roles={['STAFF', 'ADMIN']} />}>
              <Route path="app/staff/rooms" element={<StaffRoomsPage />} />
              <Route path="app/staff/book" element={<StaffBookPage />} />
              <Route path="app/staff/schedule" element={<StaffSchedulePage />} />
              <Route path="app/staff/bookings" element={<StaffBookingsPage />} />
            </Route>
            <Route element={<ProtectedRoute roles={['ADMIN']} />}>
              <Route path="app/admin/rooms" element={<AdminRoomsPage />} />
              <Route path="app/admin/equipment" element={<AdminEquipmentPage />} />
              <Route path="app/admin/users" element={<AdminUsersPage />} />
              <Route path="app/admin/bookings" element={<AdminBookingsPage />} />
              <Route path="app/admin/occupancy" element={<AdminOccupancyPage />} />
              <Route path="app/admin/security" element={<AdminSecurityPage />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </Suspense>
  )
}
