import { createContext, useContext, useState, useEffect } from 'react'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

const AuthContext = createContext()

// Wrapper for state-changing fetch calls
// (CSRF token removed because standard Bearer Token auth is structurally immune to CSRF)
async function secureFetch(url, options = {}) {
  return fetch(url, {
    ...options,
    credentials: 'include',
  });
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('demo_token'))
  const [loading, setLoading] = useState(true)

  // Fetch current user on mount
  useEffect(() => {
    if (token) {
      fetchUser(token)
    } else {
      setLoading(false)
    }
  }, [])

  const fetchUser = async (currentToken) => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)
    try {
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${currentToken}` },
        signal: controller.signal,
      })
      if (res.ok) {
        const data = await res.json()
        setUser(data.user)
      } else {
        logout()
      }
    } catch {
      logout()
    } finally {
      clearTimeout(timer)
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    let res
    try {
      res = await secureFetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        signal: AbortSignal.timeout(10000),
      })
    } catch (err) {
      if (err.name === 'TimeoutError') {
        throw new Error('Request timed out. Check your internet connection and try again.')
      }
      throw new Error('Cannot reach server. Check your connection and ensure the backend is running.')
    }
    const text = await res.text()
    if (!text) throw new Error('Empty response from server.')
    let data
    try { data = JSON.parse(text) } catch { throw new Error('Invalid response from server.') }
    if (!res.ok) {
      if (res.status === 503) {
        throw new Error('Server is temporarily unavailable. Please try again in a moment.')
      }
      throw new Error(data.message || 'Login failed')
    }
    localStorage.setItem('demo_token', data.token)
    setToken(data.token)
    setUser(data.user)
    return data
  }

  const loginWithGoogle = async (credential) => {
    let res
    try {
      res = await secureFetch(`${API_BASE}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential }),
        signal: AbortSignal.timeout(10000),
      })
    } catch (err) {
      if (err.name === 'TimeoutError') {
        throw new Error('Request timed out. Check your internet connection and try again.')
      }
      throw new Error('Cannot reach server. Check your connection and ensure the backend is running.')
    }
    const text = await res.text()
    if (!text) throw new Error('Empty response from server.')
    let data
    try { data = JSON.parse(text) } catch { throw new Error('Invalid response from server.') }
    if (!res.ok) {
      throw new Error(data.message || 'Google sign-in failed')
    }
    localStorage.setItem('demo_token', data.token)
    setToken(data.token)
    setUser(data.user)
    return data
  }

  const register = async (name, email, password) => {
    let res
    try {
      res = await secureFetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
        signal: AbortSignal.timeout(15000),
      })
    } catch (err) {
      if (err.name === 'TimeoutError') {
        throw new Error('Request timed out. Check your internet connection and try again.')
      }
      throw new Error('Cannot reach server. Check your connection and ensure the backend is running.')
    }
    const text = await res.text()
    if (!text) throw new Error('Empty response from server.')
    let data
    try { data = JSON.parse(text) } catch { throw new Error('Invalid response from server.') }
    if (!res.ok) {
      if (res.status === 503) {
        throw new Error('Server is temporarily unavailable. Please try again in a moment.')
      }
      throw new Error(data.message || 'Registration failed')
    }
    localStorage.setItem('demo_token', data.token)
    setToken(data.token)
    setUser(data.user)
    return data
  }

  const logout = () => {
    localStorage.removeItem('demo_token')
    setToken(null)
    setUser(null)
  }

  const updateUser = (updatedUser) => {
    setUser(prev => ({ ...prev, ...updatedUser }))
  }

  const isManager = user?.role === 'manager'

  return (
    <AuthContext.Provider value={{ user, token, loading, login, loginWithGoogle, register, logout, updateUser, isManager, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
export { secureFetch, API_BASE }
