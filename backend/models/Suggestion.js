const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const Suggestion = sequelize.define('Suggestion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  note: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 1,
      max: 5
    }
  },
  date_creation: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  restaurant_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'restaurants',
      key: 'id'
    }
  },
  qr_code_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'qr_codes',
      key: 'id'
    }
  },
  statut: {
    type: DataTypes.ENUM('lu', 'non_lu'),
    defaultValue: 'non_lu'
  }
}, {
  tableName: 'suggestions',
  timestamps: false
});

module.exports = Suggestion;
