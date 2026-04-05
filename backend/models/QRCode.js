const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const QRCode = sequelize.define('QRCode', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  code_unique: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true
  },
  restaurant_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'restaurants',
      key: 'id'
    }
  },
  emplacement: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  actif: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  date_creation: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'qr_codes',
  timestamps: false
});

module.exports = QRCode;
