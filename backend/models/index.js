const Restaurant = require('./Restaurant');
const Suggestion = require('./Suggestion');
const QRCode = require('./QRCode');
const Admin = require('./Admin');

// Relations Restaurant
Restaurant.hasMany(Suggestion, { foreignKey: 'restaurant_id', as: 'suggestions' });
Restaurant.hasMany(QRCode, { foreignKey: 'restaurant_id', as: 'qrCodes' });
Restaurant.hasMany(Admin, { foreignKey: 'restaurant_id', as: 'admins' });

// Relations Suggestion
Suggestion.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });
Suggestion.belongsTo(QRCode, { foreignKey: 'qr_code_id', as: 'qrCode' });

// Relations QRCode
QRCode.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });
QRCode.hasMany(Suggestion, { foreignKey: 'qr_code_id', as: 'suggestions' });

// Relations Admin
Admin.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant', allowNull: true });

module.exports = {
  Restaurant,
  Suggestion,
  QRCode,
  Admin
};
