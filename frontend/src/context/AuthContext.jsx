import { createContext, useContext, useEffect, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('campus_issue_user')
    return stored ? JSON.parse(stored) : null
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('campus_issue_token')
    if (!token) {
      setLoading(false)
      return
    }
    api.get('/auth/me')
      .then(({ data }) => {
        setUser(data.data.user)
        localStorage.setItem('campus_issue_user', JSON.stringify(data.data.user))
      })
      .catch(() => {
        localStorage.removeItem('campus_issue_token')
        localStorage.removeItem('campus_issue_user')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const saveSession = (data) => {
    localStorage.setItem('campus_issue_token', data.token)
    localStorage.setItem('campus_issue_user', JSON.stringify(data.user))
    setUser(data.user)
  }

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    saveSession(data.data)
  }

  const register = async (details) => {
    const { data } = await api.post('/auth/register', details)
    saveSession(data.data)
  }

  const logout = () => {
    localStorage.removeItem('campus_issue_token')
    localStorage.removeItem('campus_issue_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
