import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI, userAPI } from '../services/api'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(localStorage.getItem('token'))

  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const response = await authAPI.getCurrentUser()
          setUser(response.data)
        } catch (error) {
          console.error('Failed to load user:', error)
          localStorage.removeItem('token')
          setToken(null)
        }
      }
      setLoading(false)
    }

    loadUser()
  }, [token])

  const login = async (username, password) => {
    const response = await authAPI.login({ username, password })
    const { access_token } = response.data
    localStorage.setItem('token', access_token)
    setToken(access_token)
    const userResponse = await authAPI.getCurrentUser()
    setUser(userResponse.data)
    return userResponse.data
  }

  const register = async (userData) => {
    const response = await authAPI.register(userData)
    return response.data
  }

  const updateProfile = async (userData) => {
    const response = await userAPI.updateCurrentUser(userData)
    setUser(response.data)
    return response.data
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }

  const value = {
    user,
    token,
    loading,
    login,
    register,
    updateProfile,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
