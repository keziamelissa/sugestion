import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import axios from 'axios'
import { 
  MessageSquare, 
  CheckCircle, 
  Circle, 
  Trash2, 
  Star,
  Calendar,
  Loader2,
  Eye,
  EyeOff,
  RefreshCw,
  Building2,
  Filter
} from 'lucide-react'

const API_URL = 'http://localhost:3000/api'

const Suggestions = () => {
  const { user } = useAuth()
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all') // all, lu, non_lu
  const [selectedSuggestion, setSelectedSuggestion] = useState(null)
  
  // Admin filters
  const isAdmin = user?.role === 'admin' || user?.is_super_admin
  const [dateFilter, setDateFilter] = useState('all')
  const [customDate, setCustomDate] = useState('')
  const [restaurantFilter, setRestaurantFilter] = useState('all')
  const [restaurants, setRestaurants] = useState([])

  useEffect(() => {
    if (isAdmin) {
      fetchRestaurants()
    }
  }, [isAdmin])

  useEffect(() => {
    fetchSuggestions()
  }, [filter, dateFilter, customDate, restaurantFilter])

  const fetchRestaurants = async () => {
    try {
      const response = await axios.get(`${API_URL}/admins/super/restaurants`)
      setRestaurants(response.data)
    } catch (error) {
      console.error('Erreur lors du chargement des restaurants:', error)
    }
  }

  const fetchSuggestions = async () => {
    setLoading(true)
    try {
      const params = {}
      
      // Status filter
      if (filter !== 'all') {
        params.statut = filter
      }
      
      // Date filter (admin only)
      if (isAdmin && dateFilter !== 'all') {
        if (dateFilter === 'custom' && customDate) {
          params.date = customDate
        } else {
          params.period = dateFilter
        }
      }
      
      // Restaurant filter (admin only)
      if (isAdmin && restaurantFilter !== 'all') {
        params.restaurant_id = restaurantFilter
      }
      
      let url = `${API_URL}/suggestions`
      if (isAdmin) {
        url = `${API_URL}/suggestions/all`
      }
      
      const response = await axios.get(url, { params })
      setSuggestions(response.data.suggestions || response.data)
    } catch (error) {
      console.error('Erreur lors du chargement des suggestions:', error)
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (id) => {
    try {
      await axios.put(`${API_URL}/suggestions/${id}/status`, { statut: 'lu' })
      fetchSuggestions()
    } catch (error) {
      console.error('Erreur lors du marquage comme lu:', error)
    }
  }

  const markAsUnread = async (id) => {
    try {
      await axios.put(`${API_URL}/suggestions/${id}/status`, { statut: 'non_lu' })
      fetchSuggestions()
    } catch (error) {
      console.error('Erreur lors du marquage comme non lu:', error)
    }
  }

  const deleteSuggestion = async (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette suggestion ?')) return
    
    try {
      await axios.delete(`${API_URL}/suggestions/${id}`)
      fetchSuggestions()
      if (selectedSuggestion?.id === id) {
        setSelectedSuggestion(null)
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
    }
  }

  const openSuggestion = async (suggestion) => {
    setSelectedSuggestion(suggestion)
    if (suggestion.statut === 'non_lu') {
      await markAsRead(suggestion.id)
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const renderStars = (note) => {
    if (!note) return null
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            className={star <= note ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Suggestions</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            Consultez les retours de vos clients
          </p>
        </div>
        <button
          onClick={fetchSuggestions}
          className="btn-secondary flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <RefreshCw size={18} />
          Actualiser
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4">
        {/* Status Filters */}
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'all', label: 'Toutes' },
            { key: 'non_lu', label: 'Non lues' },
            { key: 'lu', label: 'Lues' }
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3 sm:px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                filter === f.key
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Admin Date and Restaurant Filters */}
        {isAdmin && (
          <div className="flex flex-wrap gap-2 items-center p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2 text-gray-600">
              <Filter size={18} />
              <span className="text-sm font-medium">Filtres:</span>
            </div>
            
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="input text-sm py-1.5 w-auto"
            >
              <option value="all">Toutes les dates</option>
              <option value="today">Aujourd'hui</option>
              <option value="yesterday">Hier</option>
              <option value="week">Cette semaine</option>
              <option value="custom">Date personnalisée</option>
            </select>
            
            {dateFilter === 'custom' && (
              <input
                type="date"
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
                className="input text-sm py-1.5 w-auto"
              />
            )}
            
            <select
              value={restaurantFilter}
              onChange={(e) => setRestaurantFilter(e.target.value)}
              className="input text-sm py-1.5 w-auto"
            >
              <option value="all">Tous les restaurants</option>
              {restaurants.map((r) => (
                <option key={r.id} value={r.id}>{r.nom}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Suggestions List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 size={40} className="animate-spin text-primary-600" />
        </div>
      ) : suggestions.length === 0 ? (
        <div className="card text-center py-8 sm:py-12">
          <MessageSquare size={48} className="mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900">Aucune suggestion</h3>
          <p className="text-gray-500 mt-1">
            Les suggestions de vos clients apparaîtront ici
          </p>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {suggestions.map((suggestion) => (
            <div
              key={suggestion.id}
              onClick={() => openSuggestion(suggestion)}
              className={`card cursor-pointer hover:shadow-lg transition-shadow p-4 sm:p-6 ${
                suggestion.statut === 'non_lu' ? 'border-l-4 border-l-primary-500' : ''
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-2 text-xs sm:text-sm">
                    {suggestion.statut === 'lu' ? (
                      <CheckCircle size={16} className="text-green-500" />
                    ) : (
                      <Circle size={16} className="text-primary-500" />
                    )}
                    <span className={`font-medium ${
                      suggestion.statut === 'lu' ? 'text-green-600' : 'text-primary-600'
                    }`}>
                      {suggestion.statut === 'lu' ? 'Lu' : 'Non lu'}
                    </span>
                    <span className="text-gray-300 hidden sm:inline">|</span>
                    <span className="text-gray-500 flex items-center gap-1">
                      <Calendar size={12} />
                      {formatDate(suggestion.date_creation)}
                    </span>
                    {isAdmin && suggestion.restaurant?.nom && (
                      <>
                        <span className="text-gray-300 hidden sm:inline">|</span>
                        <span className="flex items-center gap-1 text-gray-600">
                          <Building2 size={12} />
                          {suggestion.restaurant.nom}
                        </span>
                      </>
                    )}
                    {suggestion.qrCode?.emplacement && (
                      <>
                        <span className="text-gray-300 hidden sm:inline">|</span>
                        <span className="text-gray-500">
                          {suggestion.qrCode.emplacement}
                        </span>
                      </>
                    )}
                  </div>
                  
                  <p className="text-gray-900 text-sm sm:text-base line-clamp-2">{suggestion.message}</p>
                  
                  {suggestion.note && (
                    <div className="mt-2">
                      {renderStars(suggestion.note)}
                    </div>
                  )}
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteSuggestion(suggestion.id)
                  }}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors self-start sm:self-center"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Suggestion Detail Modal */}
      {selectedSuggestion && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-3 sm:p-4 z-50"
          onClick={() => setSelectedSuggestion(null)}
        >
          <div 
            className="bg-white rounded-xl w-full max-w-lg p-4 sm:p-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 sm:gap-3">
                {selectedSuggestion.statut === 'lu' ? (
                  <CheckCircle size={18} className="text-green-500 sm:w-5 sm:h-5" />
                ) : (
                  <Circle size={18} className="text-primary-500 sm:w-5 sm:h-5" />
                )}
                <span className={`text-xs sm:text-sm font-medium ${
                  selectedSuggestion.statut === 'lu' ? 'text-green-600' : 'text-primary-600'
                }`}>
                  {selectedSuggestion.statut === 'lu' ? 'Lu' : 'Non lu'}
                </span>
              </div>
              <button
                onClick={() => setSelectedSuggestion(null)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                ✕
              </button>
            </div>

            <div className="mb-4 text-xs sm:text-sm space-y-1">
              <span className="text-gray-500 flex items-center gap-1">
                <Calendar size={12} />
                {formatDate(selectedSuggestion.date_creation)}
              </span>
              {isAdmin && selectedSuggestion.restaurant?.nom && (
                <span className="flex items-center gap-1 text-gray-600">
                  <Building2 size={12} />
                  {selectedSuggestion.restaurant.nom}
                </span>
              )}
              {selectedSuggestion.qrCode?.emplacement && (
                <span className="text-gray-500 block sm:inline mt-1 sm:mt-0">
                  Emplacement: {selectedSuggestion.qrCode.emplacement}
                </span>
              )}
            </div>

            {selectedSuggestion.note && (
              <div className="mb-4">
                {renderStars(selectedSuggestion.note)}
              </div>
            )}

            <div className="bg-gray-50 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
              <p className="text-gray-900 text-sm sm:text-base whitespace-pre-wrap">{selectedSuggestion.message}</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              {selectedSuggestion.statut === 'non_lu' ? (
                <button
                  onClick={() => markAsRead(selectedSuggestion.id)}
                  className="flex-1 btn-primary flex items-center justify-center gap-2 text-sm sm:text-base py-2"
                >
                  <Eye size={16} />
                  Marquer comme lu
                </button>
              ) : (
                <button
                  onClick={() => markAsUnread(selectedSuggestion.id)}
                  className="flex-1 btn-secondary flex items-center justify-center gap-2 text-sm sm:text-base py-2"
                >
                  <EyeOff size={16} />
                  Marquer comme non lu
                </button>
              )}
              <button
                onClick={() => deleteSuggestion(selectedSuggestion.id)}
                className="btn-danger flex items-center justify-center gap-2 text-sm sm:text-base py-2"
              >
                <Trash2 size={16} />
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Suggestions
