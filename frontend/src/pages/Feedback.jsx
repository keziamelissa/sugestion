import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { 
  MessageSquare, 
  Star, 
  Send, 
  CheckCircle, 
  Loader2,
  Utensils,
  AlertCircle
} from 'lucide-react'

const API_URL = 'http://localhost:3000/api'

const Feedback = () => {
  const [searchParams] = useSearchParams()
  const code = searchParams.get('code')
  
  const [formData, setFormData] = useState({
    message: '',
    note: 0
  })
  const [restaurant, setRestaurant] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [hoveredStar, setHoveredStar] = useState(0)

  useEffect(() => {
    if (code) {
      verifyQRCode()
    } else {
      setLoading(false)
      setError('Code QR manquant')
    }
  }, [code])

  const verifyQRCode = async () => {
    try {
      const response = await axios.get(`${API_URL}/qrcodes/verify/${code}`)
      setRestaurant(response.data)
      setLoading(false)
    } catch (error) {
      console.error('Erreur lors de la vérification du QR code:', error)
      setError('QR code invalide ou inactif')
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      await axios.post(`${API_URL}/suggestions`, {
        message: formData.message,
        note: formData.note > 0 ? formData.note : null,
        code_unique: code
      })
      setSubmitted(true)
    } catch (error) {
      console.error('Erreur lors de l\'envoi:', error)
      setError(error.response?.data?.message || 'Erreur lors de l\'envoi de la suggestion')
    } finally {
      setSubmitting(false)
    }
  }

  const handleMessageChange = (e) => {
    setFormData(prev => ({ ...prev, message: e.target.value }))
  }

  const handleStarClick = (star) => {
    setFormData(prev => ({ ...prev, note: star }))
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={40} className="animate-spin text-primary-600" />
          <p className="text-gray-600">Vérification du QR code...</p>
        </div>
      </div>
    )
  }

  if (error && !restaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 p-4">
        <div className="card text-center max-w-md w-full">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={32} className="text-red-600" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Erreur</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <p className="text-sm text-gray-500">
            Veuillez scanner un QR code valide ou contacter le restaurant.
          </p>
        </div>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 p-4">
        <div className="card text-center max-w-md w-full">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Merci !</h1>
          <p className="text-gray-600 mb-4">
            Votre suggestion a été envoyée avec succès à <strong>{restaurant?.restaurant}</strong>.
          </p>
          <p className="text-sm text-gray-500">
            Votre retour nous aide à améliorer notre service.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 py-8 px-4">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-600 mb-4">
            <Utensils size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">TellIt</h1>
          <p className="text-gray-600 mt-1">Boîte à suggestions anonyme</p>
        </div>

        {/* Restaurant Info */}
        {restaurant && (
          <div className="card mb-6 text-center">
            <p className="text-sm text-gray-500 mb-1">Vous donnez votre avis sur</p>
            <h2 className="text-xl font-bold text-primary-600">{restaurant.restaurant}</h2>
            {restaurant.emplacement && (
              <p className="text-sm text-gray-500 mt-1">{restaurant.emplacement}</p>
            )}
          </div>
        )}

        {/* Form */}
        <div className="card">
          <div className="flex items-center gap-3 mb-6">
            <MessageSquare size={24} className="text-primary-600" />
            <h2 className="text-lg font-semibold text-gray-900">Votre suggestion</h2>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Rating */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notez votre expérience (optionnel)
              </label>
              <div className="flex gap-2 justify-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleStarClick(star)}
                    onMouseEnter={() => setHoveredStar(star)}
                    onMouseLeave={() => setHoveredStar(0)}
                    className="p-1 transition-transform hover:scale-110"
                  >
                    <Star
                      size={32}
                      className={`${
                        star <= (hoveredStar || formData.note)
                          ? 'text-yellow-400 fill-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <p className="text-center text-sm text-gray-500 mt-2">
                {formData.note > 0 && (
                  <>
                    {formData.note === 1 && 'Très insatisfait'}
                    {formData.note === 2 && 'Insatisfait'}
                    {formData.note === 3 && 'Neutre'}
                    {formData.note === 4 && 'Satisfait'}
                    {formData.note === 5 && 'Très satisfait'}
                  </>
                )}
              </p>
            </div>

            {/* Message */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Votre message *
              </label>
              <textarea
                value={formData.message}
                onChange={handleMessageChange}
                required
                rows={5}
                className="input resize-none"
                placeholder="Partagez votre expérience, vos suggestions ou vos remarques..."
                maxLength={1000}
              />
              <p className="text-xs text-gray-500 mt-1 text-right">
                {formData.message.length}/1000 caractères
              </p>
            </div>

            {/* Anonymous note */}
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-700">
                <strong>100% anonyme</strong> : Votre suggestion est complètement anonyme. 
                Aucune information personnelle n'est collectée.
              </p>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting || !formData.message.trim()}
              className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50 py-3"
            >
              {submitting ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Envoi en cours...
                </>
              ) : (
                <>
                  <Send size={20} />
                  Envoyer ma suggestion
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-gray-500 mt-6">
          Merci de nous aider à améliorer notre service !
        </p>
      </div>
    </div>
  )
}

export default Feedback
