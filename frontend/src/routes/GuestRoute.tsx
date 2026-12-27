import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

/** Pages reserved to visitors (login, register): signed-in users go to their space. */
export function GuestRoute() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Navigate to="/app" replace /> : <Outlet />
}
