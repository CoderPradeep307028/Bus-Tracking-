const stops = {
  '123': { name: 'Main Street School Stop', latitude: 40.712776, longitude: -74.005974 },
  '456': { name: 'Central Park Stop', latitude: 40.785091, longitude: -73.968285 },
  '789': { name: 'Brooklyn Avenue Stop', latitude: 40.678178, longitude: -73.944158 },
};

function getStopById(stopId) {
  return stops[stopId] || null;
}

module.exports = {
  stops,
  getStopById,
};
