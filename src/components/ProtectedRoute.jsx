import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ requiredRole }) {
  const { user, profile } = useAuth()

  // If no user at all, go to login
  if (!user) return <Navigate to="/login" replace />

  // If a specific role is required and doesn't match, go to login
  if (requiredRole && profile && profile.role !== requiredRole) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}