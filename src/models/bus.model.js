const mongoose = require('mongoose');

const BusSchema = new mongoose.Schema({
  busId: { type: String, required: true, unique: true, index: true },
  name: { type: String, default: 'Unnamed bus' },
  route: { type: String },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Bus', BusSchema);
