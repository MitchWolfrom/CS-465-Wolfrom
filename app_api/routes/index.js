const express = require('express');
const router = express.Router();

const tripsController = require('../controllers/trips');

// /api/trips -> GET all trips, POST new trip
router
    .route('/trips')
    .get(tripsController.tripsList)
    .post(tripsController.tripsAddTrip);

// /api/trips/:tripCode -> GET single trip, PUT update trip, DELETE trip
router
    .route('/trips/:tripCode')
    .get(tripsController.tripsFindByCode)
    .put(tripsController.tripsUpdateTrip)
    .delete(tripsController.tripsDeleteTrip);

module.exports = router;