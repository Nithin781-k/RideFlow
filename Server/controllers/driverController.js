const driverService = require('../services/driverService');

/**
 * POST /api/driver/apply
 */
async function apply(req, res) {
  const result = await driverService.applyAsDriver(req.user, req.body);

  res.status(201).json({
    success: true,
    message: 'Driver application submitted and pending admin verification',
    data: result,
  });
}

/**
 * GET /api/driver/profile
 */
async function getMyProfile(req, res) {
  const result = await driverService.getMyDriverProfile(req.user._id);

  res.status(200).json({
    success: true,
    data: result,
  });
}

/**
 * PATCH /api/driver/availability
 */
async function updateAvailability(req, res) {
  const profile = await driverService.updateDriverAvailability(
    req.user._id,
    req.body.isAvailable
  );

  res.status(200).json({
    success: true,
    message: `Driver is now ${profile.isAvailable ? 'available' : 'offline'}`,
    data: { profile },
  });
}

module.exports = {
  apply,
  getMyProfile,
  updateAvailability,
};
