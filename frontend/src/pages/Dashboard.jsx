import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { QRCodeCanvas } from 'qrcode.react'
import html2canvas from 'html2canvas'
import { 
  QrCode, 
  Download, 
  Copy, 
  CheckCircle, 
  MessageSquare, 
  Eye,
  Utensils,
  Loader2,
  TrendingUp,
  Star,
  Users,
  Building2,
  Trash2,
  Plus
} from 'lucide-react'
import axios from 'axios'
import { Link } from 'react-router-dom'

const API_URL = 'http://localhost:3000/api'

const Dashboard = () => {
  const { user } = useAuth()
  const qrRef = useRef(null)
  
  const [stats, setStats] = useState({
    total: 0,
    nonLus: 0,
    lus: 0,
    moyenneNotes: 0
  })
  const [qrCodes, setQrCodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)
  
  // Admin sections state
  const [isAdmin, setIsAdmin] = useState(false)
  const [restaurants, setRestaurants] = useState([])
  const [admins, setAdmins] = useState([])
  const [allSuggestions, setAllSuggestions] = useState([])
  const [dateFilter, setDateFilter] = useState('all')
  const [customDate, setCustomDate] = useState('')
  const [restaurantFilter, setRestaurantFilter] = useState('all')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newAdmin, setNewAdmin] = useState({
    nom: '',
    email: '',
    mot_de_passe: '',
    restaurant_id: ''
  })

  useEffect(() => {
    // Check if user is admin/super admin
    setIsAdmin(user?.role === 'admin' || user?.is_super_admin)
    fetchDashboardData()
  }, [user])

  const fetchDashboardData = async (adminCheck = false) => {
    try {
      if (adminCheck || user?.role === 'admin' || user?.is_super_admin === true) {
        // Admin: fetch global stats
        const [statsRes, restaurantsRes, adminsRes] = await Promise.all([
          axios.get(`${API_URL}/admins/super/stats`),
          axios.get(`${API_URL}/admins/super/restaurants`),
          axios.get(`${API_URL}/admins/super/all-admins`)
        ])
        
        setStats({
          total: statsRes.data.totalSuggestions,
          nonLus: statsRes.data.suggestionsByStatus?.non_lu || 0,
          lus: statsRes.data.suggestionsByStatus?.lu || 0,
          moyenneNotes: statsRes.data.averageRating || 0
        })
        setRestaurants(restaurantsRes.data)
        setAdmins(adminsRes.data)
        if (statsRes.data.recentSuggestions) {
          setAllSuggestions(statsRes.data.recentSuggestions)
        }
      } else {
        // Restaurant: fetch own stats
        const [statsRes, profileRes] = await Promise.all([
          axios.get(`${API_URL}/suggestions/stats`),
          axios.get(`${API_URL}/restaurants/profile`)
        ])
        
        setStats(statsRes.data)
        setQrCodes(profileRes.data.qrCodes || [])
      }
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error)
    } finally {
      setLoading(false)
    }
  }

  const getPublicUrl = (codeUnique) => {
    // URL que les clients scanneront pour accéder au formulaire
    return `${window.location.origin}/feedback?code=${codeUnique}`
  }

  const copyToClipboard = (codeUnique) => {
    navigator.clipboard.writeText(getPublicUrl(codeUnique))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const downloadQRCode = async (qrCode) => {
    setDownloading(true)
    try {
      const element = document.getElementById(`qr-card-${qrCode.id}`)
      if (!element) return

      const canvas = await html2canvas(element, {
        backgroundColor: '#ffffff',
        scale: 2
      })

      const link = document.createElement('a')
      link.download = `QRCode-${user.nom}-${qrCode.emplacement}.jpg`
      link.href = canvas.toDataURL('image/jpeg', 0.9)
      link.click()
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error)
    } finally {
      setDownloading(false)
    }
  }

  // Admin helper functions
  const fetchAllSuggestions = async () => {
    try {
      let url = `${API_URL}/suggestions/all`
      const params = new URLSearchParams()
      
      if (dateFilter !== 'all') {
        if (dateFilter === 'custom' && customDate) {
          params.append('date', customDate)
        } else {
          params.append('period', dateFilter)
        }
      }
      
      if (restaurantFilter !== 'all') {
        params.append('restaurant_id', restaurantFilter)
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`
      }
      
      const response = await axios.get(url)
      setAllSuggestions(response.data)
    } catch (error) {
      console.error('Erreur lors du chargement des suggestions:', error)
    }
  }

  useEffect(() => {
    if (isAdmin && (dateFilter !== 'all' || restaurantFilter !== 'all')) {
      fetchAllSuggestions()
    }
  }, [dateFilter, customDate, restaurantFilter])

  const deleteRestaurant = async (id) => {
    if (!confirm('Supprimer ce restaurant et toutes ses données ?')) return
    try {
      await axios.delete(`${API_URL}/admins/super/restaurants/${id}`)
      fetchDashboardData()
    } catch (error) {
      alert('Erreur lors de la suppression')
    }
  }

  const deleteAdmin = async (id) => {
    if (!confirm('Supprimer cet admin ?')) return
    try {
      await axios.delete(`${API_URL}/admins/super/admins/${id}`)
      fetchDashboardData()
    } catch (error) {
      alert('Erreur lors de la suppression')
    }
  }

  const createAdmin = async (e) => {
    e.preventDefault()
    try {
      await axios.post(`${API_URL}/admins/super/create-admin`, newAdmin)
      setShowCreateModal(false)
      setNewAdmin({ nom: '', email: '', mot_de_passe: '', restaurant_id: '' })
      fetchDashboardData()
      alert('Admin créé avec succès !')
    } catch (error) {
      alert(error.response?.data?.message || 'Erreur lors de la création')
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 size={40} className="animate-spin text-primary-600" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
        <p className="text-gray-600 mt-1">Bienvenue, {user?.nom}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
            <MessageSquare size={24} className="text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total suggestions</p>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-yellow-100 flex items-center justify-center">
            <Eye size={24} className="text-yellow-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Non lues</p>
            <p className="text-2xl font-bold text-gray-900">{stats.nonLus}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
            <CheckCircle size={24} className="text-green-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Lues</p>
            <p className="text-2xl font-bold text-gray-900">{stats.lus}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
            <Star size={24} className="text-purple-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Note moyenne</p>
            <p className="text-2xl font-bold text-gray-900">
              {stats.moyenneNotes > 0 ? `${stats.moyenneNotes}/5` : '-'}
            </p>
          </div>
        </div>
      </div>

      {/* Content Section */}
      {isAdmin ? (
        // Admin View - Show Restaurants, Suggestions, Admins
        <>
          {/* Restaurants Section */}
          <div className="card bg-white">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Building2 size={24} className="text-primary-600" />
                <h2 className="text-lg font-semibold text-gray-900">Restaurants ({restaurants.length})</h2>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Nom</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Email</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Téléphone</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Créé le</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {restaurants.map((restaurant) => (
                    <tr key={restaurant.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-gray-900">{restaurant.nom}</td>
                      <td className="py-3 px-4 text-gray-600">{restaurant.email}</td>
                      <td className="py-3 px-4 text-gray-600">{restaurant.telephone || '-'}</td>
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
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Suggestions Section with Filters */}
          <div className="card bg-white">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2">
                <MessageSquare size={24} className="text-primary-600" />
                <h2 className="text-lg font-semibold text-gray-900">Suggestions ({allSuggestions.length})</h2>
              </div>
              
              {/* Filters */}
              <div className="flex flex-wrap gap-2">
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="input text-sm py-1.5"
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
                    className="input text-sm py-1.5"
                  />
                )}
                
                <select
                  value={restaurantFilter}
                  onChange={(e) => setRestaurantFilter(e.target.value)}
                  className="input text-sm py-1.5"
                >
                  <option value="all">Tous les restaurants</option>
                  {restaurants.map((r) => (
                    <option key={r.id} value={r.id}>{r.nom}</option>
                  ))}
                </select>
              </div>
            </div>
            
            {/* Suggestions List */}
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {allSuggestions.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <MessageSquare size={48} className="mx-auto mb-4 opacity-50" />
                  <p>Aucune suggestion trouvée</p>
                </div>
              ) : (
                allSuggestions.map((suggestion) => (
                  <div key={suggestion.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium text-gray-900">
                            {suggestion.restaurant?.nom || 'Restaurant inconnu'}
                          </span>
                          <span className="text-gray-400">•</span>
                          <span className="text-sm text-gray-500">
                            {formatDate(suggestion.date_creation)}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-xs ${
                            suggestion.statut === 'lu' 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            {suggestion.statut === 'lu' ? 'Lu' : 'Non lu'}
                          </span>
                        </div>
                        <p className="text-gray-700 text-sm line-clamp-2">{suggestion.message}</p>
                      </div>
                      {suggestion.note > 0 && (
                        <div className="flex items-center gap-1 text-yellow-500">
                          <Star size={16} fill="currentColor" />
                          <span className="text-sm font-medium">{suggestion.note}/5</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Admins Section */}
          <div className="card bg-white">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <Users size={24} className="text-primary-600" />
                <h2 className="text-lg font-semibold text-gray-900">Administrateurs ({admins.length})</h2>
              </div>
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn-primary flex items-center gap-2 text-sm"
              >
                <Plus size={18} />
                Créer un admin
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Nom</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Email</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Restaurant</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Rôle</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {admins.map((admin) => (
                    <tr key={admin.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-gray-900">{admin.nom}</td>
                      <td className="py-3 px-4 text-gray-600">{admin.email}</td>
                      <td className="py-3 px-4 text-gray-600">
                        {admin.restaurant?.nom || 'Super Admin'}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          admin.is_super_admin
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {admin.is_super_admin ? 'Super Admin' : 'Admin'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {!admin.is_super_admin && (
                          <button
                            onClick={() => deleteAdmin(admin.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Supprimer"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        // Restaurant View - Show QR Codes
        <div className="card">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <QrCode size={24} className="text-primary-600" />
            <h2 className="text-lg font-semibold text-gray-900">Vos QR Codes</h2>
          </div>
          <Link 
            to="/suggestions" 
            className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto"
          >
            <MessageSquare size={18} />
            Voir les suggestions
          </Link>
        </div>

        {qrCodes.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Utensils size={48} className="mx-auto mb-4 opacity-50" />
            <p>Aucun QR code généré</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {qrCodes.map((qrCode) => (
              <div 
                key={qrCode.id} 
                id={`qr-card-${qrCode.id}`}
                className="border border-gray-200 rounded-xl p-4 sm:p-6 bg-white"
              >
                {/* QR Code Display */}
                <div className="bg-white p-2 sm:p-4 rounded-lg">
                  <div className="flex justify-center mb-4">
                    <QRCodeCanvas
                      value={getPublicUrl(qrCode.code_unique)}
                      size={160}
                      level="H"
                      includeMargin={true}
                    />
                  </div>
                  
                  <div className="text-center space-y-2">
                    <h3 className="font-semibold text-gray-900">{user.nom}</h3>
                    <p className="text-sm text-gray-500">{qrCode.emplacement}</p>
                    <p className="text-xs text-gray-400">
                      Scannez pour envoyer une suggestion
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-2 mt-4">
                  <button
                    onClick={() => copyToClipboard(qrCode.code_unique)}
                    className="flex-1 btn-secondary flex items-center justify-center gap-2 text-sm py-2"
                  >
                    {copied ? (
                      <>
                        <CheckCircle size={16} className="text-green-600" />
                        Copié !
                      </>
                    ) : (
                      <>
                        <Copy size={16} />
                        Copier lien
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => downloadQRCode(qrCode)}
                    disabled={downloading}
                    className="flex-1 btn-primary flex items-center justify-center gap-2 text-sm py-2 disabled:opacity-50"
                  >
                    {downloading ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Download size={16} />
                    )}
                    Télécharger
                  </button>
                </div>

                {/* Code unique (for reference) */}
                <div className="mt-4 p-2 bg-gray-50 rounded text-center overflow-hidden">
                  <p className="text-xs text-gray-500">Code unique:</p>
                  <p className="text-xs sm:text-sm font-mono text-gray-700 truncate">{qrCode.code_unique}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 p-3 sm:p-4 bg-blue-50 rounded-lg">
          <div className="flex items-start gap-3">
            <TrendingUp size={20} className="text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-blue-900 text-sm sm:text-base">Comment utiliser votre QR Code</h4>
              <ol className="mt-2 text-xs sm:text-sm text-blue-700 space-y-1 list-decimal list-inside">
                <li>Téléchargez votre QR code en JPEG</li>
                <li>Imprimez-le et affichez-le dans votre restaurant</li>
                <li>Les clients scannent et envoient des suggestions anonymes</li>
                <li>Consultez les suggestions dans l&apos;onglet &quot;Suggestions&quot;</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Create Admin Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Créer un administrateur</h2>
            <form onSubmit={createAdmin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom
                </label>
                <input
                  type="text"
                  value={newAdmin.nom}
                  onChange={(e) => setNewAdmin(prev => ({ ...prev, nom: e.target.value }))}
                  required
                  className="input"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={newAdmin.email}
                  onChange={(e) => setNewAdmin(prev => ({ ...prev, email: e.target.value }))}
                  required
                  className="input"
                  placeholder="admin@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mot de passe
                </label>
                <input
                  type="password"
                  value={newAdmin.mot_de_passe}
                  onChange={(e) => setNewAdmin(prev => ({ ...prev, mot_de_passe: e.target.value }))}
                  required
                  minLength={6}
                  className="input"
                  placeholder="••••••"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Restaurant
                </label>
                <select
                  value={newAdmin.restaurant_id}
                  onChange={(e) => setNewAdmin(prev => ({ ...prev, restaurant_id: e.target.value }))}
                  required
                  className="input"
                >
                  <option value="">Sélectionner un restaurant</option>
                  {restaurants.map((r) => (
                    <option key={r.id} value={r.id}>{r.nom}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Annuler
                </button>
                <button type="submit" className="flex-1 btn-primary">
                  Créer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
