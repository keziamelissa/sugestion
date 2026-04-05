const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authMiddleware, superAdminMiddleware } = require('../middleware/auth');

// Créer un super admin (premier setup - sans authentification)
router.post('/setup-super', adminController.createSuperAdmin);

// Connexion admin/super admin
router.post('/login', adminController.login);

// Récupérer le profil de l'admin connecté
router.get('/profile', authMiddleware, adminController.getProfile);

// Routes pour les admins de restaurant (gérées par le restaurant principal)
router.get('/', authMiddleware, adminController.getAll);
router.post('/', authMiddleware, adminController.createAdminForRestaurant);
router.put('/:id', authMiddleware, adminController.update);
router.put('/:id/reset-password', authMiddleware, adminController.resetPassword);
router.delete('/:id', authMiddleware, adminController.delete);

// ============ SUPER ADMIN ROUTES ============
// Toutes ces routes nécessitent le rôle super_admin

// Créer un admin pour un restaurant spécifique
router.post('/super/create-admin', superAdminMiddleware, adminController.createAdminForRestaurant);

// Voir tous les admins de la plateforme
router.get('/super/all-admins', superAdminMiddleware, adminController.getAllAdmins);

// Voir tous les restaurants
router.get('/super/restaurants', superAdminMiddleware, adminController.getAllRestaurants);

// Statistiques globales
router.get('/super/stats', superAdminMiddleware, adminController.getGlobalStats);

// Supprimer un restaurant
router.delete('/super/restaurants/:id', superAdminMiddleware, adminController.deleteRestaurant);

// Modifier n'importe quel admin
router.put('/super/admins/:id', superAdminMiddleware, adminController.updateAnyAdmin);

// Supprimer n'importe quel admin
router.delete('/super/admins/:id', superAdminMiddleware, adminController.deleteAnyAdmin);

module.exports = router;
