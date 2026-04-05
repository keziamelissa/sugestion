import { createContext, useState, useContext, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext()

const API_URL = 'http://localhost:3000/api'

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      fetchProfile()
    } else {
      setLoading(false)
    }
  }, [token])

  const fetchProfile = async () => {
    try {
      // Try admin profile first (more specific role)
      const adminResponse = await axios.get(`${API_URL}/admins/profile`)
      setUser({ ...adminResponse.data, role: 'admin' })
    } catch (adminError) {
      // If admin profile fails, try restaurant profile
      try {
        const response = await axios.get(`${API_URL}/restaurants/profile`)
        setUser({ ...response.data, role: 'restaurant' })
      } catch (restaurantError) {
        console.error('Erreur lors de la récupération du profil:', restaurantError)
        logout()
      }
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, mot_de_passe) => {
    try {
      // Try admin login first (more specific role)
      const adminResponse = await axios.post(`${API_URL}/admins/login`, {
        email,
        mot_de_passe
      })
      
      const { token, admin } = adminResponse.data
      
      localStorage.setItem('token', token)
      setToken(token)
      setUser({ ...admin, role: 'admin', is_super_admin: admin.is_super_admin })
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      return { success: true, role: 'admin', is_super_admin: admin.is_super_admin }
    } catch (adminError) {
      // If admin login fails, try restaurant login
      try {
        const response = await axios.post(`${API_URL}/restaurants/login`, {
          email,
          mot_de_passe
        })
        
        const { token, restaurant } = response.data
        
        localStorage.setItem('token', token)
        setToken(token)
        setUser({ ...restaurant, role: 'restaurant' })
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
        
        return { success: true, role: 'restaurant' }
      } catch (restaurantError) {
        return {
          success: false,
          message: 'Email ou mot de passe incorrect'
        }
      }
    }
  }

  const register = async (formData) => {
    try {
      const response = await axios.post(`${API_URL}/restaurants/register`, formData)
      
      const { token, restaurant } = response.data
      
      localStorage.setItem('token', token)
      setToken(token)
      setUser(restaurant)
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      return { success: true, data: response.data }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Erreur d\'inscription'
      }
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    delete axios.defaults.headers.common['Authorization']
  }

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
