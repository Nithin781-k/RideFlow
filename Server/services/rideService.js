const Ride = require('../models/Ride');
const { CURRENCY, RIDE_STATUS } = require('../config/constants');
const { calculateRideFare } = require('./fareService');

function formatSafeRide(ride) {
  return {
    id: ride._id,
    riderId: ride.riderId,
    driverId: ride.driverId,
    vehicleId: ride.vehicleId,
    vehicleType: ride.vehicleType,
    pickupLocation: ride.pickupLocation,
    dropoffLocation: ride.dropoffLocation,
    distanceKm: ride.distanceKm,
    fareBreakdown: ride.fareBreakdown,
    estimatedFare: ride.estimatedFare,
    finalFare: ride.finalFare,
    preferredPaymentMethod: ride.preferredPaymentMethod,
    status: ride.status,
    currency: CURRENCY,
    createdAt: ride.createdAt,
    updatedAt: ride.updatedAt,
  };
}

function estimateRideFare(payload) {
  return calculateRideFare(payload);
}

/**
 * Creates a ride request with backend-recalculated distance & fare and authenticated riderId.
 */
async function createRideRequest(
  riderId,
  { pickupLocation, dropoffLocation, vehicleType, preferredPaymentMethod }
) {
  const fareQuote = calculateRideFare({
    pickupLocation,
    dropoffLocation,
    vehicleType,
  });

  const ride = await Ride.create({
    riderId,
    vehicleType: fareQuote.vehicleType,
    pickupLocation,
    dropoffLocation,
    distanceKm: fareQuote.distanceKm,
    fareBreakdown: fareQuote.fareBreakdown,
    estimatedFare: fareQuote.estimatedFare,
    preferredPaymentMethod,
    status: RIDE_STATUS.REQUESTED,
  });

  return formatSafeRide(ride);
}

/**
 * Returns paginated rides belonging strictly to the authenticated rider, newest first.
 */
async function getRiderRides(riderId, { page = 1, limit = 10 }) {
  const skip = (page - 1) * limit;

  const [rides, total] = await Promise.all([
    Ride.find({ riderId }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Ride.countDocuments({ riderId }),
  ]);

  return {
    rides: rides.map(formatSafeRide),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

module.exports = {
  formatSafeRide,
  estimateRideFare,
  createRideRequest,
  getRiderRides,
};
