const bcrypt = require('bcryptjs');
const { Restaurant, QRCode } = require('../models');
const { generateToken } = require('../middleware/auth');

const restaurantController = {
  // Inscription d'un nouveau restaurant
  register: async (req, res) => {
    try {
      const { nom, email, mot_de_passe, adresse, telephone } = req.body;

      // Vérifier si l'email existe déjà
      const existingRestaurant = await Restaurant.findOne({ where: { email } });
      if (existingRestaurant) {
        return res.status(400).json({ message: 'Cet email est déjà utilisé' });
      }

      // Hasher le mot de passe
      const hashedPassword = await bcrypt.hash(mot_de_passe, 10);

      // Créer le restaurant
      const restaurant = await Restaurant.create({
        nom,
        email,
        mot_de_passe: hashedPassword,
        adresse,
        telephone
      });

      // Générer un QR code unique pour le restaurant
      const codeUnique = `REST_${restaurant.id}_${Date.now()}`;
      await QRCode.create({
        code_unique: codeUnique,
        restaurant_id: restaurant.id,
        emplacement: 'Principal'
      });

      // Générer le token JWT
      const token = generateToken({
        id: restaurant.id,
        email: restaurant.email,
        type: 'restaurant'
      });

      res.status(201).json({
        message: 'Restaurant créé avec succès',
        token,
        restaurant: {
          id: restaurant.id,
          nom: restaurant.nom,
          email: restaurant.email
        },
        qrCode: codeUnique
      });
    } catch (error) {
      console.error('Erreur lors de l\'inscription:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Connexion
  login: async (req, res) => {
    try {
      const { email, mot_de_passe } = req.body;

      // Vérifier si le restaurant existe
      const restaurant = await Restaurant.findOne({ where: { email } });
      if (!restaurant) {
        return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
      }

      // Vérifier le mot de passe
      const isPasswordValid = await bcrypt.compare(mot_de_passe, restaurant.mot_de_passe);
      if (!isPasswordValid) {
        return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
      }

      // Générer le token JWT
      const token = generateToken({
        id: restaurant.id,
        email: restaurant.email,
        type: 'restaurant'
      });

      res.json({
        message: 'Connexion réussie',
        token,
        restaurant: {
          id: restaurant.id,
          nom: restaurant.nom,
          email: restaurant.email
        }
      });
    } catch (error) {
      console.error('Erreur lors de la connexion:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Récupérer le profil du restaurant connecté
  getProfile: async (req, res) => {
    try {
      const restaurant = await Restaurant.findByPk(req.user.id, {
        include: [
          { model: QRCode, as: 'qrCodes', where: { actif: true }, required: false }
        ]
      });

      if (!restaurant) {
        return res.status(404).json({ message: 'Restaurant non trouvé' });
      }

      res.json({
        id: restaurant.id,
        nom: restaurant.nom,
        email: restaurant.email,
        adresse: restaurant.adresse,
        telephone: restaurant.telephone,
        qrCodes: restaurant.qrCodes
      });
    } catch (error) {
      console.error('Erreur lors de la récupération du profil:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Mettre à jour le profil
  updateProfile: async (req, res) => {
    try {
      const { nom, adresse, telephone } = req.body;

      await Restaurant.update(
        { nom, adresse, telephone },
        { where: { id: req.user.id } }
      );

      res.json({ message: 'Profil mis à jour avec succès' });
    } catch (error) {
      console.error('Erreur lors de la mise à jour du profil:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  }
};

module.exports = restaurantController;
