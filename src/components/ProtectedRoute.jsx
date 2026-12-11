import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ requiredRole }) {
  const { user, profile } = useAuth()

  // If no user at all, go to login
  if (!user) return <Navigate to="/login" replace />

  // If user exists but role doesn't match, go to login
  if (profile && profile.role !== requiredRole) {
    return <Navigate to="/login" replace />
  }

  // Otherwise, let them through!
  return <Outlet />
}