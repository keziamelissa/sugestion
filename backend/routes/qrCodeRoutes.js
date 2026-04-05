const express = require('express');
const router = express.Router();
const qrCodeController = require('../controllers/qrCodeController');
const { authMiddleware } = require('../middleware/auth');

// Route publique pour vérifier un QR code
router.get('/verify/:code_unique', qrCodeController.verify);

// Routes protégées pour le restaurant
router.get('/', authMiddleware, qrCodeController.getAll);
router.post('/', authMiddleware, qrCodeController.create);
router.get('/:id', authMiddleware, qrCodeController.getById);
router.put('/:id', authMiddleware, qrCodeController.update);
router.patch('/:id/toggle', authMiddleware, qrCodeController.toggleStatus);
router.delete('/:id', authMiddleware, qrCodeController.delete);

module.exports = router;
