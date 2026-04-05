import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Building2, Trash2, Plus, Loader2, ArrowLeft } from 'lucide-react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const API_URL = 'http://localhost:3000/api'

const Restaurants = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRestaurants()
  }, [])

  const fetchRestaurants = async () => {
    try {
      const response = await axios.get(`${API_URL}/admins/super/restaurants`)
      setRestaurants(response.data)
    } catch (error) {
      console.error('Erreur lors du chargement des restaurants:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteRestaurant = async (id) => {
    if (!confirm('Supprimer ce restaurant et toutes ses données ?')) return
    try {
      await axios.delete(`${API_URL}/admins/super/restaurants/${id}`)
      fetchRestaurants()
    } catch (error) {
      alert('Erreur lors de la suppression')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 size={40} className="animate-spin text-primary-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/dashboard')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={24} className="text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Restaurants</h1>
          <p className="text-gray-600 mt-1">{restaurants.length} restaurant(s)</p>
        </div>
      </div>

      {/* Restaurants Table */}
      <div className="card bg-white">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4 font-medium text-gray-700">Nom</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Email</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Téléphone</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Adresse</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Créé le</th>
                <th className="text-center py-3 px-4 font-medium text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {restaurants.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-gray-500">
                    <Building2 size={48} className="mx-auto mb-4 opacity-50" />
                    <p>Aucun restaurant</p>
                  </td>
                </tr>
              ) : (
                restaurants.map((restaurant) => (
                  <tr key={restaurant.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">{restaurant.nom}</td>
                    <td className="py-3 px-4 text-gray-600">{restaurant.email}</td>
                    <td className="py-3 px-4 text-gray-600">{restaurant.telephone || '-'}</td>
                    <td className="py-3 px-4 text-gray-600">{restaurant.adresse || '-'}</td>
                    <td className="py-3 px-4 text-gray-600">
                      {new Date(restaurant.date_creation).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => deleteRestaurant(restaurant.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Restaurants
