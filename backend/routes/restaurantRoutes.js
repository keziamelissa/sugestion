const express = require('express');
const router = express.Router();
const restaurantController = require('../controllers/restaurantController');
const { authMiddleware } = require('../middleware/auth');

// Routes publiques
router.post('/register', restaurantController.register);
router.post('/login', restaurantController.login);

// Routes protégées
router.get('/profile', authMiddleware, restaurantController.getProfile);
router.put('/profile', authMiddleware, restaurantController.updateProfile);

module.exports = router;
