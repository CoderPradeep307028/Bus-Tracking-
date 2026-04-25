const redisClient = require('../config/redis');
const LocationHistory = require('../models/location.model');
const { haversineDistance } = require('../utils/distance');

const HISTORY_BATCH_SIZE = 50;
const HISTORY_FLUSH_INTERVAL_MS = 2000;
const LOCATION_HASH_PREFIX = 'bus:latest:';
const GEO_KEY = 'bus_locations';

let historyQueue = [];
let flushInterval;

async function saveBusLocation({ busId, latitude, longitude, timestamp }) {
  const now = new Date(timestamp);
  const key = `${LOCATION_HASH_PREFIX}${busId}`;

  const previous = await redisClient.hGetAll(key);

  const latest = {
    busId,
    latitude,
    longitude,
    timestamp: now.toISOString(),
    speedMps: null,
  };

  if (previous && previous.latitude && previous.longitude && previous.timestamp) {
    const prevLat = parseFloat(previous.latitude);
    const prevLon = parseFloat(previous.longitude);
    const prevTime = new Date(previous.timestamp);
    const distance = haversineDistance(prevLat, prevLon, latitude, longitude);
    const timeDelta = Math.max((now.getTime() - prevTime.getTime()) / 1000, 0.1);
    latest.speedMps = Number((distance / timeDelta).toFixed(2));
  }

  await Promise.all([
    redisClient.geoAdd(GEO_KEY, { longitude, latitude, member: busId }),
    redisClient.hSet(key, {
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      timestamp: now.toISOString(),
      speedMps: latest.speedMps ? latest.speedMps.toString() : '0',
    }),
  ]);

  enqueueHistory({ busId, latitude, longitude, timestamp: now, speedMps: latest.speedMps });
  return latest;
}

async function getLatestBusLocation(busId) {
  const key = `${LOCATION_HASH_PREFIX}${busId}`;
  const data = await redisClient.hGetAll(key);
  if (!data || Object.keys(data).length === 0) {
    return null;
  }
  return {
    busId,
    latitude: parseFloat(data.latitude),
    longitude: parseFloat(data.longitude),
    timestamp: data.timestamp,
    speedMps: parseFloat(data.speedMps) || null,
  };
}

async function findNearbyBuses(latitude, longitude, radiusMeters = 1000) {
  const raw = await redisClient.sendCommand([
    'GEOSEARCH',
    GEO_KEY,
    'FROMLONLAT',
    longitude.toString(),
    latitude.toString(),
    'BYRADIUS',
    radiusMeters.toString(),
    'm',
    'ASC',
    'COUNT',
    '50',
    'WITHDIST',
  ]);

  return raw.map((entry) => ({
    busId: entry[0],
    distanceMeters: parseFloat(entry[1]),
  }));
}

function enqueueHistory(record) {
  historyQueue.push(record);
  if (historyQueue.length >= HISTORY_BATCH_SIZE) {
    flushHistoryQueue().catch((error) => console.error('History flush failed:', error));
  }
}

async function flushHistoryQueue() {
  if (historyQueue.length === 0) {
    return;
  }

  const batch = historyQueue.splice(0, HISTORY_BATCH_SIZE);
  const documents = batch.map((record) => ({
    busId: record.busId,
    location: {
      type: 'Point',
      coordinates: [record.longitude, record.latitude],
    },
    timestamp: record.timestamp,
    speedMps: record.speedMps,
  }));

  await LocationHistory.insertMany(documents, { ordered: false });
}

async function startHistoryFlushLoop() {
  if (flushInterval) {
    return;
  }
  flushInterval = setInterval(() => {
    flushHistoryQueue().catch((error) => console.error('Periodic flush error:', error));
  }, HISTORY_FLUSH_INTERVAL_MS);
}

module.exports = {
  saveBusLocation,
  getLatestBusLocation,
  findNearbyBuses,
  startHistoryFlushLoop,
};
