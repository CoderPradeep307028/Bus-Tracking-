const mongoose = require('mongoose');

const LocationHistorySchema = new mongoose.Schema({
  busId: { type: String, required: true, index: true },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number],
      required: true,
    },
  },
  timestamp: { type: Date, required: true, index: true },
  speedMps: { type: Number },
});

LocationHistorySchema.index({ location: '2dsphere' });

module.exports = mongoose.model('LocationHistory', LocationHistorySchema);
