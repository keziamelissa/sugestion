const { QRCode, Restaurant } = require('../models');
const crypto = require('crypto');

const qrCodeController = {
  // Créer un nouveau QR code
  create: async (req, res) => {
    try {
      const { emplacement } = req.body;

      // Générer un code unique
      const codeUnique = `QR_${req.user.id}_${crypto.randomBytes(8).toString('hex').toUpperCase()}`;

      const qrCode = await QRCode.create({
        code_unique: codeUnique,
        restaurant_id: req.user.id,
        emplacement: emplacement || 'Sans emplacement'
      });

      res.status(201).json({
        message: 'QR code créé avec succès',
        qrCode: {
          id: qrCode.id,
          code_unique: qrCode.code_unique,
          emplacement: qrCode.emplacement,
          actif: qrCode.actif
        }
      });
    } catch (error) {
      console.error('Erreur lors de la création du QR code:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Récupérer tous les QR codes du restaurant
  getAll: async (req, res) => {
    try {
      const qrCodes = await QRCode.findAll({
        where: { restaurant_id: req.user.id },
        include: [
          {
            model: Restaurant,
            as: 'restaurant',
            attributes: ['nom']
          }
        ],
        order: [['date_creation', 'DESC']]
      });

      res.json(qrCodes);
    } catch (error) {
      console.error('Erreur lors de la récupération des QR codes:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Récupérer un QR code par ID
  getById: async (req, res) => {
    try {
      const { id } = req.params;

      const qrCode = await QRCode.findOne({
        where: { id, restaurant_id: req.user.id }
      });

      if (!qrCode) {
        return res.status(404).json({ message: 'QR code non trouvé' });
      }

      res.json(qrCode);
    } catch (error) {
      console.error('Erreur lors de la récupération du QR code:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Activer/Désactiver un QR code
  toggleStatus: async (req, res) => {
    try {
      const { id } = req.params;

      const qrCode = await QRCode.findOne({
        where: { id, restaurant_id: req.user.id }
      });

      if (!qrCode) {
        return res.status(404).json({ message: 'QR code non trouvé' });
      }

      await qrCode.update({ actif: !qrCode.actif });

      res.json({
        message: `QR code ${qrCode.actif ? 'activé' : 'désactivé'}`,
        qrCode
      });
    } catch (error) {
      console.error('Erreur lors de la mise à jour du QR code:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Mettre à jour l'emplacement
  update: async (req, res) => {
    try {
      const { id } = req.params;
      const { emplacement } = req.body;

      const qrCode = await QRCode.findOne({
        where: { id, restaurant_id: req.user.id }
      });

      if (!qrCode) {
        return res.status(404).json({ message: 'QR code non trouvé' });
      }

      await qrCode.update({ emplacement });

      res.json({ message: 'QR code mis à jour', qrCode });
    } catch (error) {
      console.error('Erreur lors de la mise à jour du QR code:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Supprimer un QR code
  delete: async (req, res) => {
    try {
      const { id } = req.params;

      const qrCode = await QRCode.findOne({
        where: { id, restaurant_id: req.user.id }
      });

      if (!qrCode) {
        return res.status(404).json({ message: 'QR code non trouvé' });
      }

      await qrCode.destroy();

      res.json({ message: 'QR code supprimé avec succès' });
    } catch (error) {
      console.error('Erreur lors de la suppression du QR code:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Vérifier un QR code (public)
  verify: async (req, res) => {
    try {
      const { code_unique } = req.params;

      const qrCode = await QRCode.findOne({
        where: { code_unique, actif: true },
        include: [
          {
            model: Restaurant,
            as: 'restaurant',
            attributes: ['nom']
          }
        ]
      });

      if (!qrCode) {
        return res.status(404).json({ message: 'QR code invalide ou inactif' });
      }

      res.json({
        valid: true,
        restaurant: qrCode.restaurant.nom,
        emplacement: qrCode.emplacement
      });
    } catch (error) {
      console.error('Erreur lors de la vérification du QR code:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  }
};

module.exports = qrCodeController;
