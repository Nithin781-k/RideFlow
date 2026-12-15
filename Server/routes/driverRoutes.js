const express = require('express');
const driverController = require('../controllers/driverController');
const { protect } = require('../middleware/authMiddleware');
const { authorize, requireVerifiedDriver } = require('../middleware/roleMiddleware');
const { csrfProtect } = require('../middleware/csrfMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const {
  driverApplicationSchema,
  driverAvailabilitySchema,
} = require('../utils/validators');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.post(
  '/apply',
  protect,
  authorize(ROLES.RIDER, ROLES.DRIVER),
  csrfProtect,
  validate(driverApplicationSchema),
  driverController.apply
);

router.get(
  '/profile',
  protect,
  authorize(ROLES.RIDER, ROLES.DRIVER),
  driverController.getMyProfile
);

router.patch(
  '/availability',
  protect,
  authorize(ROLES.DRIVER),
  requireVerifiedDriver,
  csrfProtect,
  validate(driverAvailabilitySchema),
  driverController.updateAvailability
);

module.exports = router;
