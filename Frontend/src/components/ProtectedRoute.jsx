import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, requireManager = false }) {
  const { isAuthenticated, isManager, loading } = useAuth()
  const location = useLocation()

  if (loading) return null

  if (!isAuthenticated) {
    const redirectPath = location.pathname.replace(/^\//, '')
    return <Navigate to={`/login${redirectPath ? `?redirect=${encodeURIComponent(redirectPath)}` : ''}`} replace />
  }

  if (requireManager && !isManager) return <Navigate to="/" replace />

  return children
}
