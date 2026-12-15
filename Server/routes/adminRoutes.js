const express = require('express');
const adminController = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { csrfProtect } = require('../middleware/csrfMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const {
  adminDriverListQuerySchema,
  verifyDriverSchema,
} = require('../utils/validators');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.use(protect, authorize(ROLES.ADMIN));

router.get(
  '/drivers',
  validate(adminDriverListQuerySchema, 'query'),
  adminController.listDrivers
);

router.patch(
  '/drivers/:id/verify',
  csrfProtect,
  validate(verifyDriverSchema),
  adminController.verifyDriver
);

module.exports = router;
