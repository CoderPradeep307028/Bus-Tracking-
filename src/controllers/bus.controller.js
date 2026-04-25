const locationService = require('../services/location.service');
const { getStopById } = require('../models/stop.model');
const { calculateEtaForStop } = require('../services/eta.service');

async function createBusLocation(req, res, next) {
  try {
    const { busId, latitude, longitude, timestamp } = req.body;
    if (!busId || typeof latitude !== 'number' || typeof longitude !== 'number') {
      return res.status(400).json({ error: 'busId, latitude, and longitude are required.' });
    }

    const eventTime = timestamp ? new Date(timestamp) : new Date();
    if (Number.isNaN(eventTime.getTime())) {
      return res.status(400).json({ error: 'timestamp must be a valid ISO8601 string or number.' });
    }

    const latest = await locationService.saveBusLocation({ busId, latitude, longitude, timestamp: eventTime });
    req.io?.to(`bus-${busId}`).emit('busLocationUpdate', latest);

    return res.status(202).json({
      message: 'Location accepted',
      busId,
      latest,
    });
  } catch (error) {
    next(error);
  }
}

async function getBusLocation(req, res, next) {
  try {
    const { busId } = req.params;
    const latest = await locationService.getLatestBusLocation(busId);
    if (!latest) {
      return res.status(404).json({ error: 'Bus not found.' });
    }
    return res.json(latest);
  } catch (error) {
    next(error);
  }
}

async function getBusEta(req, res, next) {
  try {
    const { busId } = req.params;
    const { stopId } = req.query;

    if (!stopId) {
      return res.status(400).json({ error: 'stopId query is required.' });
    }

    const stop = getStopById(stopId);
    if (!stop) {
      return res.status(404).json({ error: `Stop ${stopId} is not registered on this backend.` });
    }

    const latest = await locationService.getLatestBusLocation(busId);
    if (!latest) {
      return res.status(404).json({ error: 'Bus not found.' });
    }

    const eta = calculateEtaForStop(latest, stop);
    return res.json({
      busId,
      stopId,
      stopName: stop.name,
      eta,
      latest,
    });
  } catch (error) {
    next(error);
  }
}

async function getNearbyBuses(req, res, next) {
  try {
    const lat = parseFloat(req.query.lat);
    const lon = parseFloat(req.query.lon);
    const radius = parseFloat(req.query.radius) || 1000;

    if (Number.isNaN(lat) || Number.isNaN(lon)) {
      return res.status(400).json({ error: 'lat and lon are required numbers.' });
    }

    const nearby = await locationService.findNearbyBuses(lat, lon, radius);
    return res.json({ center: { lat, lon }, radius, nearby });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createBusLocation,
  getBusLocation,
  getBusEta,
  getNearbyBuses,
};
