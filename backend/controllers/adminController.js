const bcrypt = require('bcryptjs');
const { Admin, Restaurant, QRCode } = require('../models');
const { generateToken } = require('../middleware/auth');

const adminController = {
  // Créer un super admin (premier setup ou par un super admin existant)
  createSuperAdmin: async (req, res) => {
    try {
      const { nom, email, mot_de_passe } = req.body;

      // Vérifier si l'email existe déjà
      const existingAdmin = await Admin.findOne({ where: { email } });
      if (existingAdmin) {
        return res.status(400).json({ message: 'Cet email est déjà utilisé' });
      }

      // Hasher le mot de passe
      const hashedPassword = await bcrypt.hash(mot_de_passe, 10);

      // Créer le super admin
      const admin = await Admin.create({
        nom,
        email,
        mot_de_passe: hashedPassword,
        restaurant_id: null,
        is_super_admin: true,
        role: 'super_admin'
      });

      // Générer le token JWT
      const token = generateToken({
        id: admin.id,
        email: admin.email,
        is_super_admin: true,
        role: admin.role,
        type: 'admin'
      });

      res.status(201).json({
        message: 'Super administrateur créé avec succès',
        token,
        admin: {
          id: admin.id,
          nom: admin.nom,
          email: admin.email,
          role: admin.role,
          is_super_admin: true
        }
      });
    } catch (error) {
      console.error('Erreur lors de la création du super admin:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Connexion admin/super admin
  login: async (req, res) => {
    try {
      const { email, mot_de_passe } = req.body;

      // Vérifier si l'admin existe
      const admin = await Admin.findOne({
        where: { email },
        include: [{ model: Restaurant, as: 'restaurant', required: false }]
      });

      if (!admin) {
        return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
      }

      // Vérifier le mot de passe
      const isPasswordValid = await bcrypt.compare(mot_de_passe, admin.mot_de_passe);
      if (!isPasswordValid) {
        return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
      }

      // Générer le token JWT
      const token = generateToken({
        id: admin.id,
        email: admin.email,
        restaurant_id: admin.restaurant_id,
        is_super_admin: admin.is_super_admin,
        role: admin.role,
        type: 'admin'
      });

      res.json({
        message: 'Connexion réussie',
        token,
        admin: {
          id: admin.id,
          nom: admin.nom,
          email: admin.email,
          role: admin.role,
          is_super_admin: admin.is_super_admin,
          restaurant: admin.restaurant ? admin.restaurant.nom : null
        }
      });
    } catch (error) {
      console.error('Erreur lors de la connexion:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Récupérer tous les admins du restaurant
  getAll: async (req, res) => {
    try {
      const admins = await Admin.findAll({
        where: { restaurant_id: req.user.id },
        attributes: ['id', 'nom', 'email', 'role', 'date_creation']
      });

      res.json(admins);
    } catch (error) {
      console.error('Erreur lors de la récupération des admins:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Mettre à jour un admin
  update: async (req, res) => {
    try {
      const { id } = req.params;
      const { nom, email, role } = req.body;

      const admin = await Admin.findOne({
        where: { id, restaurant_id: req.user.id }
      });

      if (!admin) {
        return res.status(404).json({ message: 'Administrateur non trouvé' });
      }

      await admin.update({ nom, email, role });

      res.json({ message: 'Administrateur mis à jour', admin });
    } catch (error) {
      console.error('Erreur lors de la mise à jour de l\'admin:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Réinitialiser le mot de passe
  resetPassword: async (req, res) => {
    try {
      const { id } = req.params;
      const { nouveau_mot_de_passe } = req.body;

      const admin = await Admin.findOne({
        where: { id, restaurant_id: req.user.id }
      });

      if (!admin) {
        return res.status(404).json({ message: 'Administrateur non trouvé' });
      }

      const hashedPassword = await bcrypt.hash(nouveau_mot_de_passe, 10);
      await admin.update({ mot_de_passe: hashedPassword });

      res.json({ message: 'Mot de passe réinitialisé avec succès' });
    } catch (error) {
      console.error('Erreur lors de la réinitialisation du mot de passe:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Supprimer un admin
  delete: async (req, res) => {
    try {
      const { id } = req.params;

      const admin = await Admin.findOne({
        where: { id, restaurant_id: req.user.id }
      });

      if (!admin) {
        return res.status(404).json({ message: 'Administrateur non trouvé' });
      }

      await admin.destroy();

      res.json({ message: 'Administrateur supprimé avec succès' });
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'admin:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // ============ SUPER ADMIN METHODS ============

  // Créer un admin pour un restaurant spécifique (par le super admin)
  createAdminForRestaurant: async (req, res) => {
    try {
      const { nom, email, mot_de_passe, role, restaurant_id } = req.body;

      // Vérifier si le restaurant existe
      const restaurant = await Restaurant.findByPk(restaurant_id);
      if (!restaurant) {
        return res.status(404).json({ message: 'Restaurant non trouvé' });
      }

      // Vérifier si l'email existe déjà
      const existingAdmin = await Admin.findOne({ where: { email } });
      if (existingAdmin) {
        return res.status(400).json({ message: 'Cet email est déjà utilisé' });
      }

      // Hasher le mot de passe
      const hashedPassword = await bcrypt.hash(mot_de_passe, 10);

      // Créer l'admin
      const admin = await Admin.create({
        nom,
        email,
        mot_de_passe: hashedPassword,
        restaurant_id,
        is_super_admin: false,
        role: role || 'lecteur'
      });

      res.status(201).json({
        message: 'Administrateur créé avec succès pour le restaurant',
        admin: {
          id: admin.id,
          nom: admin.nom,
          email: admin.email,
          role: admin.role,
          restaurant_id: admin.restaurant_id
        }
      });
    } catch (error) {
      console.error('Erreur lors de la création de l\'admin:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Récupérer tous les admins (super admin uniquement)
  getAllAdmins: async (req, res) => {
    try {
      const admins = await Admin.findAll({
        include: [
          { model: Restaurant, as: 'restaurant', attributes: ['id', 'nom'], required: false }
        ],
        order: [['date_creation', 'DESC']]
      });

      res.json(admins);
    } catch (error) {
      console.error('Erreur lors de la récupération de tous les admins:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Récupérer tous les restaurants (super admin uniquement)
  getAllRestaurants: async (req, res) => {
    try {
      const restaurants = await Restaurant.findAll({
        attributes: { exclude: ['mot_de_passe'] },
        include: [
          { model: Admin, as: 'admins', attributes: ['id', 'nom', 'email', 'role'] },
          { model: QRCode, as: 'qrCodes' }
        ],
        order: [['date_creation', 'DESC']]
      });

      res.json(restaurants);
    } catch (error) {
      console.error('Erreur lors de la récupération des restaurants:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Voir les statistiques globales (super admin)
  getGlobalStats: async (req, res) => {
    try {
      const { Restaurant, Suggestion, QRCode, Admin } = require('../models');

      const totalRestaurants = await Restaurant.count();
      const totalSuggestions = await Suggestion.count();
      const totalQRCodes = await QRCode.count();
      const totalAdmins = await Admin.count();

      // Suggestions par statut
      const suggestionsNonLues = await Suggestion.count({ where: { statut: 'non_lu' } });
      const suggestionsLues = await Suggestion.count({ where: { statut: 'lu' } });

      // Dernières suggestions
      const recentSuggestions = await Suggestion.findAll({
        limit: 10,
        order: [['date_creation', 'DESC']],
        include: [
          { model: Restaurant, as: 'restaurant', attributes: ['nom'] }
        ]
      });

      res.json({
        totalRestaurants,
        totalSuggestions,
        totalQRCodes,
        totalAdmins,
        suggestionsByStatus: {
          lu: suggestionsLues,
          non_lu: suggestionsNonLues
        },
        recentSuggestions
      });
    } catch (error) {
      console.error('Erreur lors de la récupération des stats globales:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Supprimer un restaurant (super admin)
  deleteRestaurant: async (req, res) => {
    try {
      const { id } = req.params;

      const restaurant = await Restaurant.findByPk(id);
      if (!restaurant) {
        return res.status(404).json({ message: 'Restaurant non trouvé' });
      }

      // Supprimer le restaurant (les suggestions et QR codes seront supprimés en cascade)
      await restaurant.destroy();

      res.json({ message: 'Restaurant et toutes ses données supprimés avec succès' });
    } catch (error) {
      console.error('Erreur lors de la suppression du restaurant:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Modifier un admin quelconque (super admin)
  updateAnyAdmin: async (req, res) => {
    try {
      const { id } = req.params;
      const { nom, email, role, restaurant_id, is_super_admin } = req.body;

      const admin = await Admin.findByPk(id);
      if (!admin) {
        return res.status(404).json({ message: 'Administrateur non trouvé' });
      }

      await admin.update({ nom, email, role, restaurant_id, is_super_admin });

      res.json({ message: 'Administrateur mis à jour', admin });
    } catch (error) {
      console.error('Erreur lors de la mise à jour de l\'admin:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Supprimer un admin quelconque (super admin)
  deleteAnyAdmin: async (req, res) => {
    try {
      const { id } = req.params;

      const admin = await Admin.findByPk(id);
      if (!admin) {
        return res.status(404).json({ message: 'Administrateur non trouvé' });
      }

      // Empêcher la suppression de soi-même
      if (parseInt(id) === req.user.id) {
        return res.status(400).json({ message: 'Vous ne pouvez pas supprimer votre propre compte' });
      }

      await admin.destroy();

      res.json({ message: 'Administrateur supprimé avec succès' });
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'admin:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Récupérer le profil de l'admin connecté
  getProfile: async (req, res) => {
    try {
      const admin = await Admin.findByPk(req.user.id, {
        attributes: ['id', 'nom', 'email', 'role', 'is_super_admin', 'restaurant_id', 'date_creation'],
        include: [
          { model: Restaurant, as: 'restaurant', attributes: ['id', 'nom', 'email', 'adresse', 'telephone'], required: false }
        ]
      });

      if (!admin) {
        return res.status(404).json({ message: 'Administrateur non trouvé' });
      }

      res.json(admin);
    } catch (error) {
      console.error('Erreur lors de la récupération du profil:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  }
};

module.exports = adminController;
