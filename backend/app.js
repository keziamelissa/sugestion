require('dotenv').config();

const express = require('express');
const cors = require('cors');
const sequelize = require('./config/sequelize');

// Import des routes
const restaurantRoutes = require('./routes/restaurantRoutes');
const suggestionRoutes = require('./routes/suggestionRoutes');
const qrCodeRoutes = require('./routes/qrCodeRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/suggestions', suggestionRoutes);
app.use('/api/qrcodes', qrCodeRoutes);
app.use('/api/admins', adminRoutes);

// Route de test
app.get('/', (req, res) => {
  res.json({
    message: 'API Boîte à Suggestions électronique',
    version: '1.0.0',
    status: 'running'
  });
});

// Gestion des erreurs 404
app.use((req, res) => {
  res.status(404).json({ message: 'Route non trouvée' });
});

// Gestion globale des erreurs
app.use((err, req, res, next) => {
  console.error('Erreur:', err);
  res.status(500).json({
    message: 'Erreur serveur interne',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Connexion à la base de données et démarrage du serveur
async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connexion à PostgreSQL réussie.');

    // Synchronisation des modèles (création des tables si elles n'existent pas)
    await sequelize.sync({ alter: true });
    console.log('✅ Tables synchronisées.');

    app.listen(PORT, () => {
      console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Erreur lors du démarrage:', error);
    process.exit(1);
  }
}

startServer();
