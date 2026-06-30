import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('inv_token'))

  useEffect(() => {
    const handle = () => {
      setToken(null)
    }
    window.addEventListener('inv:logout', handle)
    return () => window.removeEventListener('inv:logout', handle)
  }, [])

  const login = (newToken) => {
    localStorage.setItem('inv_token', newToken)
    setToken(newToken)
  }

  const logout = () => {
    localStorage.removeItem('inv_token')
    setToken(null)
  }

  return (
    <AuthContext.Provider value={{ token, isAuthenticated: !!token, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
