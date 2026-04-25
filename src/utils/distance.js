const EARTH_RADIUS_METERS = 6371000;

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

function haversineDistance(lat1, lon1, lat2, lon2) {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
}

function estimateEta(current, stop, speedMps) {
  const distance = haversineDistance(current.latitude, current.longitude, stop.latitude, stop.longitude);
  const effectiveSpeed = speedMps && speedMps > 0 ? speedMps : 8.0;
  const seconds = distance / effectiveSpeed;
  return new Date(Date.now() + seconds * 1000).toISOString();
}

function calculateEtaForStop(latest, stop) {
  return estimateEta(latest, stop, latest.speedMps);
}

module.exports = {
  haversineDistance,
  estimateEta,
  calculateEtaForStop,
};
