const { calculateEtaForStop: calculateEtaUtil } = require('../utils/distance');

function calculateEtaForStop(latest, stop) {
  return calculateEtaUtil(latest, stop);
}

module.exports = {
  calculateEtaForStop,
};
