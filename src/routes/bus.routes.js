const express = require('express');
const busController = require('../controllers/bus.controller');

const router = express.Router();

router.post('/bus/location', busController.createBusLocation);
router.get('/bus/:busId/location', busController.getBusLocation);
router.get('/bus/:busId/eta', busController.getBusEta);
router.get('/buses/nearby', busController.getNearbyBuses);

module.exports = router;
