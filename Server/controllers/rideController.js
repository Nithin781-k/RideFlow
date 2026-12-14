const rideService = require('../services/rideService');

/**
 * POST /api/rides/estimate
 */
function estimateFare(req, res) {
  const estimate = rideService.estimateRideFare(req.body);

  res.status(200).json({
    success: true,
    data: estimate,
  });
}

/**
 * POST /api/rides
 */
async function createRide(req, res) {
  const ride = await rideService.createRideRequest(req.user._id, req.body);

  res.status(201).json({
    success: true,
    message: 'Ride request created',
    data: { ride },
  });
}

/**
 * GET /api/rides/my
 */
async function getMyRides(req, res) {
  const result = await rideService.getRiderRides(req.user._id, req.query);

  res.status(200).json({
    success: true,
    data: result,
  });
}

module.exports = {
  estimateFare,
  createRide,
  getMyRides,
};
