const express = require('express');
const rideController = require('../controllers/rideController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { csrfProtect } = require('../middleware/csrfMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const {
  rideEstimateSchema,
  createRideSchema,
  myRidesQuerySchema,
} = require('../utils/validators');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.post(
  '/estimate',
  protect,
  authorize(ROLES.RIDER),
  csrfProtect,
  validate(rideEstimateSchema),
  rideController.estimateFare
);

router.post(
  '/',
  protect,
  authorize(ROLES.RIDER),
  csrfProtect,
  validate(createRideSchema),
  rideController.createRide
);

router.get(
  '/my',
  protect,
  authorize(ROLES.RIDER),
  validate(myRidesQuerySchema, 'query'),
  rideController.getMyRides
);

module.exports = router;
