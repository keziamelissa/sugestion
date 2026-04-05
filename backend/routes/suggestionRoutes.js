const express = require('express');
const router = express.Router();
const suggestionController = require('../controllers/suggestionController');
const { authMiddleware } = require('../middleware/auth');

// Route publique pour créer une suggestion (via QR code)
router.post('/', suggestionController.create);

// Routes protégées pour le restaurant
router.get('/', authMiddleware, suggestionController.getAll);
router.get('/stats', authMiddleware, suggestionController.getStats);
router.get('/:id', authMiddleware, suggestionController.getById);
router.put('/:id/status', authMiddleware, suggestionController.updateStatus);
router.delete('/:id', authMiddleware, suggestionController.delete);

module.exports = router;
