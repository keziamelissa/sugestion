const { Suggestion, Restaurant, QRCode } = require('../models');
const { Op } = require('sequelize');

const suggestionController = {
  // Créer une nouvelle suggestion (accès public via QR code)
  create: async (req, res) => {
    try {
      const { message, note, code_unique } = req.body;

      // Vérifier si le QR code existe
      const qrCode = await QRCode.findOne({
        where: { code_unique, actif: true },
        include: [{ model: Restaurant, as: 'restaurant' }]
      });

      if (!qrCode) {
        return res.status(404).json({ message: 'QR code invalide ou inactif' });
      }

      // Créer la suggestion
      const suggestion = await Suggestion.create({
        message,
        note: note || null,
        restaurant_id: qrCode.restaurant_id,
        qr_code_id: qrCode.id,
        statut: 'non_lu'
      });

      res.status(201).json({
        message: 'Suggestion envoyée avec succès',
        suggestion: {
          id: suggestion.id,
          message: suggestion.message,
          note: suggestion.note,
          statut: suggestion.statut,
          date_creation: suggestion.date_creation
        }
      });
    } catch (error) {
      console.error('Erreur lors de la création de la suggestion:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Récupérer toutes les suggestions du restaurant (avec filtres) - ou toutes pour le super admin
  getAll: async (req, res) => {
    try {
      const { statut, page = 1, limit = 20 } = req.query;
      const offset = (page - 1) * limit;

      // Si super admin, peut voir toutes les suggestions
      const isSuperAdmin = req.user.is_super_admin || req.user.role === 'super_admin';
      const whereClause = isSuperAdmin ? {} : { restaurant_id: req.user.id };
      
      if (statut) {
        whereClause.statut = statut;
      }

      const { count, rows: suggestions } = await Suggestion.findAndCountAll({
        where: whereClause,
        include: [
          { model: QRCode, as: 'qrCode', attributes: ['emplacement'] },
          ...(isSuperAdmin ? [{ model: Restaurant, as: 'restaurant', attributes: ['id', 'nom'] }] : [])
        ],
        order: [['date_creation', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      res.json({
        suggestions,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit)
        }
      });
    } catch (error) {
      console.error('Erreur lors de la récupération des suggestions:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Récupérer une suggestion par ID - super admin peut voir toutes
  getById: async (req, res) => {
    try {
      const { id } = req.params;
      const isSuperAdmin = req.user.is_super_admin || req.user.role === 'super_admin';
      
      const whereClause = isSuperAdmin ? { id } : { id, restaurant_id: req.user.id };

      const suggestion = await Suggestion.findOne({
        where: whereClause,
        include: [
          { model: QRCode, as: 'qrCode', attributes: ['emplacement'] },
          ...(isSuperAdmin ? [{ model: Restaurant, as: 'restaurant', attributes: ['id', 'nom'] }] : [])
        ]
      });

      if (!suggestion) {
        return res.status(404).json({ message: 'Suggestion non trouvée' });
      }

      // Marquer comme lu si elle est non_lu
      if (suggestion.statut === 'non_lu') {
        await suggestion.update({ statut: 'lu' });
      }

      res.json(suggestion);
    } catch (error) {
      console.error('Erreur lors de la récupération de la suggestion:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Marquer une suggestion comme lue/non lue - super admin peut modifier toutes
  updateStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { statut } = req.body;
      const isSuperAdmin = req.user.is_super_admin || req.user.role === 'super_admin';
      
      const whereClause = isSuperAdmin ? { id } : { id, restaurant_id: req.user.id };

      const suggestion = await Suggestion.findOne({ where: whereClause });

      if (!suggestion) {
        return res.status(404).json({ message: 'Suggestion non trouvée' });
      }

      await suggestion.update({ statut });

      res.json({ message: 'Statut mis à jour', suggestion });
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Supprimer une suggestion - super admin peut supprimer toutes
  delete: async (req, res) => {
    try {
      const { id } = req.params;
      const isSuperAdmin = req.user.is_super_admin || req.user.role === 'super_admin';
      
      const whereClause = isSuperAdmin ? { id } : { id, restaurant_id: req.user.id };

      const suggestion = await Suggestion.findOne({ where: whereClause });

      if (!suggestion) {
        return res.status(404).json({ message: 'Suggestion non trouvée' });
      }

      await suggestion.destroy();

      res.json({ message: 'Suggestion supprimée avec succès' });
    } catch (error) {
      console.error('Erreur lors de la suppression de la suggestion:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  },

  // Statistiques des suggestions - super admin voit les stats globales
  getStats: async (req, res) => {
    try {
      const isSuperAdmin = req.user.is_super_admin || req.user.role === 'super_admin';
      const whereClause = isSuperAdmin ? {} : { restaurant_id: req.user.id };

      const total = await Suggestion.count({ where: whereClause });

      const nonLus = await Suggestion.count({
        where: { ...whereClause, statut: 'non_lu' }
      });

      const lus = await Suggestion.count({
        where: { ...whereClause, statut: 'lu' }
      });

      // Moyenne des notes
      const notes = await Suggestion.findAll({
        where: {
          ...whereClause,
          note: { [Op.not]: null }
        },
        attributes: ['note']
      });

      const moyenneNotes = notes.length > 0
        ? notes.reduce((acc, curr) => acc + curr.note, 0) / notes.length
        : 0;

      res.json({
        total,
        nonLus,
        lus,
        moyenneNotes: Math.round(moyenneNotes * 10) / 10
      });
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques:', error);
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  }
};

module.exports = suggestionController;
