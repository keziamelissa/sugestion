import { Link } from 'react-router-dom'
import { 
  MessageSquare, 
  QrCode, 
  Utensils, 
  Shield, 
  Zap, 
  Star,
  ArrowRight,
  CheckCircle,
  Clock
} from 'lucide-react'

const Home = () => {
  const features = [
    {
      icon: QrCode,
      title: 'QR Code Unique',
      description: 'Chaque restaurant reçoit un QR code personnalisé à afficher pour les clients'
    },
    {
      icon: Shield,
      title: '100% Anonyme',
      description: 'Les clients peuvent envoyer des suggestions sans révéler leur identité'
    },
    {
      icon: Zap,
      title: 'Réponse Rapide',
      description: 'Recevez les suggestions en temps réel et améliorez votre service'
    },
    {
      icon: Star,
      title: 'Notes & Feedback',
      description: 'Les clients peuvent donner une note et laisser un message détaillé'
    }
  ]

  const steps = [
    {
      number: '1',
      title: 'Créez votre compte',
      description: 'Inscrivez votre restaurant en quelques secondes'
    },
    {
      number: '2',
      title: 'Téléchargez votre QR',
      description: 'Obtenez votre QR code personnalisé au format JPEG'
    },
    {
      number: '3',
      title: 'Affichez-le',
      description: 'Placez le QR code sur les tables ou à l\'entrée'
    },
    {
      number: '4',
      title: 'Lisez les avis',
      description: 'Consultez les suggestions et améliorez votre établissement'
    }
  ]

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
                <Utensils size={18} className="text-white" />
              </div>
              <span className="font-bold text-lg sm:text-xl text-gray-900">TellIt</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <Link to="/login" className="text-sm sm:text-base text-gray-600 hover:text-gray-900 font-medium">
                Connexion
              </Link>
              <Link to="/register" className="btn-primary text-sm py-2 px-3 sm:px-4">
                Créer un compte
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-12 sm:py-20 bg-gradient-to-br from-primary-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4 sm:mb-6">
              La boîte à suggestions
              <span className="text-primary-600"> modernisée</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 mb-6 sm:mb-8 px-4">
              Permettez à vos clients de donner leur avis en toute simplicité. 
              Scannez, écrivez, envoyez. C'est aussi simple que ça.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-4">
              <Link to="/register" className="btn-primary text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 flex items-center justify-center gap-2">
                <Utensils size={20} />
                Je suis restaurateur
              </Link>
              <a 
                href="#comment-ca-marche" 
                className="btn-secondary text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 flex items-center justify-center gap-2"
              >
                Comment ça marche
                <ArrowRight size={20} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 sm:mb-4">
              Pourquoi choisir TellIt ?
            </h2>
            <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
              Une solution simple et efficace pour recueillir l'avis de vos clients
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <div key={index} className="card text-center hover:shadow-lg transition-shadow p-5 sm:p-6">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-primary-100 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Icon size={24} className="text-primary-600 sm:w-7 sm:h-7" />
                  </div>
                  <h3 className="font-semibold text-base sm:text-lg text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm sm:text-base text-gray-600">
                    {feature.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="comment-ca-marche" className="py-12 sm:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 sm:mb-4">
              Comment ça marche ?
            </h2>
            <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
              4 étapes simples pour commencer à recevoir des suggestions
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                <div className="card text-center p-5 sm:p-6">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary-600 text-white flex items-center justify-center text-lg sm:text-xl font-bold mx-auto mb-3 sm:mb-4">
                    {step.number}
                  </div>
                  <h3 className="font-semibold text-base sm:text-lg text-gray-900 mb-1 sm:mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm sm:text-base text-gray-600">
                    {step.description}
                  </p>
                </div>
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                    <ArrowRight size={24} className="text-gray-300" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-6">
                Améliorez votre restaurant grâce aux retours clients
              </h2>
              <div className="space-y-3 sm:space-y-4">
                {[
                  'Identifiez rapidement les points à améliorer',
                  'Répondez aux attentes de vos clients',
                  'Augmentez la satisfaction et la fidélisation',
                  'Prenez des décisions basées sur des données réelles'
                ].map((benefit, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <CheckCircle size={18} className="text-green-500 mt-0.5 flex-shrink-0 sm:w-5 sm:h-5" />
                    <span className="text-sm sm:text-base text-gray-700">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-gradient-to-br from-primary-100 to-primary-50 rounded-2xl p-4 sm:p-8">
              <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 max-w-sm mx-auto">
                <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-primary-100 flex items-center justify-center">
                    <MessageSquare size={16} className="text-primary-600 sm:w-5 sm:h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm sm:text-base">Nouvelle suggestion</p>
                    <p className="text-xs sm:text-sm text-gray-500">Table 5 • Il y a 2 min</p>
                  </div>
                </div>
                <p className="text-gray-700 text-sm mb-2 sm:mb-3">
                  "Excellent service ! Le dessert était délicieux. Peut-être ajouter plus d'options végétariennes ?"
                </p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={14} className="text-yellow-400 fill-yellow-400 sm:w-4 sm:h-4" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 sm:py-20 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3 sm:mb-4">
            Prêt à écouter vos clients ?
          </h2>
          <p className="text-base sm:text-xl text-primary-100 mb-6 sm:mb-8 max-w-2xl mx-auto px-4">
            Créez votre compte gratuitement et recevez votre QR code en quelques minutes
          </p>
          <Link 
            to="/register" 
            className="inline-flex items-center gap-2 bg-white text-primary-600 px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-semibold text-base sm:text-lg hover:bg-primary-50 transition-colors"
          >
            <Utensils size={18} className="sm:w-5 sm:h-5" />
            Créer mon compte maintenant
            <ArrowRight size={18} className="sm:w-5 sm:h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
                <Utensils size={18} className="text-white" />
              </div>
              <span className="font-bold text-lg sm:text-xl text-white">TellIt</span>
            </div>
            <p className="text-xs sm:text-sm text-center md:text-left">
              © 2024 TellIt. Tous droits réservés.
            </p>
            <div className="flex gap-4 sm:gap-6">
              <Link to="/login" className="text-sm sm:text-base hover:text-white transition-colors">
                Connexion
              </Link>
              <Link to="/register" className="text-sm sm:text-base hover:text-white transition-colors">
                Inscription
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Home
