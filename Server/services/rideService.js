const mongoose = require('mongoose');
const Ride = require('../models/Ride');
const Vehicle = require('../models/Vehicle');
const DriverProfile = require('../models/DriverProfile');
const AppError = require('../utils/AppError');
const { CURRENCY, RIDE_STATUS } = require('../config/constants');
const { calculateRideFare } = require('./fareService');

const ACTIVE_RIDE_STATUSES = [
  RIDE_STATUS.ACCEPTED,
  RIDE_STATUS.ARRIVED,
  RIDE_STATUS.IN_PROGRESS,
];

const VALID_DRIVER_TRANSITIONS = Object.freeze({
  [RIDE_STATUS.ACCEPTED]: [RIDE_STATUS.ARRIVED, RIDE_STATUS.CANCELLED],
  [RIDE_STATUS.ARRIVED]: [RIDE_STATUS.IN_PROGRESS, RIDE_STATUS.CANCELLED],
  [RIDE_STATUS.IN_PROGRESS]: [RIDE_STATUS.COMPLETED],
});

function formatVehicleSummary(vehicle) {
  if (!vehicle || typeof vehicle !== 'object' || !vehicle.plateNumber) return null;
  return {
    id: vehicle._id,
    vehicleType: vehicle.vehicleType,
    make: vehicle.make,
    model: vehicle.model,
    color: vehicle.color,
    plateNumber: vehicle.plateNumber,
  };
}

function formatSafeRide(ride) {
  const populatedDriver =
    ride.driverId && typeof ride.driverId === 'object' && ride.driverId.name
      ? { id: ride.driverId._id, name: ride.driverId.name }
      : null;

  return {
    id: ride._id,
    riderId: ride.riderId,
    driverId: populatedDriver ? populatedDriver.id : ride.driverId,
    driver: populatedDriver,
    vehicleId:
      ride.vehicleId && typeof ride.vehicleId === 'object' && ride.vehicleId._id
        ? ride.vehicleId._id
        : ride.vehicleId,
    vehicle: formatVehicleSummary(ride.vehicleId),
    vehicleType: ride.vehicleType,
    pickupLocation: ride.pickupLocation,
    dropoffLocation: ride.dropoffLocation,
    distanceKm: ride.distanceKm,
    fareBreakdown: ride.fareBreakdown,
    estimatedFare: ride.estimatedFare,
    finalFare: ride.finalFare,
    preferredPaymentMethod: ride.preferredPaymentMethod,
    status: ride.status,
    cancelledBy: ride.cancelledBy || null,
    cancellationReason: ride.cancellationReason || null,
    acceptedAt: ride.acceptedAt || null,
    arrivedAt: ride.arrivedAt || null,
    startedAt: ride.startedAt || null,
    completedAt: ride.completedAt || null,
    cancelledAt: ride.cancelledAt || null,
    currency: CURRENCY,
    createdAt: ride.createdAt,
    updatedAt: ride.updatedAt,
  };
}

/**
 * Formats a ride for drivers without exposing rider email, phone, or internal account data.
 */
function formatDriverRide(ride) {
  const riderName =
    ride.riderId && typeof ride.riderId === 'object' && ride.riderId.name
      ? ride.riderId.name
      : null;

  return {
    id: ride._id,
    rider: riderName ? { name: riderName } : null,
    driverId: ride.driverId,
    vehicleId:
      ride.vehicleId && typeof ride.vehicleId === 'object' && ride.vehicleId._id
        ? ride.vehicleId._id
        : ride.vehicleId,
    vehicle: formatVehicleSummary(ride.vehicleId),
    vehicleType: ride.vehicleType,
    pickupLocation: ride.pickupLocation,
    dropoffLocation: ride.dropoffLocation,
    distanceKm: ride.distanceKm,
    fareBreakdown: ride.fareBreakdown,
    estimatedFare: ride.estimatedFare,
    finalFare: ride.finalFare,
    preferredPaymentMethod: ride.preferredPaymentMethod,
    status: ride.status,
    cancelledBy: ride.cancelledBy || null,
    cancellationReason: ride.cancellationReason || null,
    acceptedAt: ride.acceptedAt || null,
    arrivedAt: ride.arrivedAt || null,
    startedAt: ride.startedAt || null,
    completedAt: ride.completedAt || null,
    cancelledAt: ride.cancelledAt || null,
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
    Ride.find({ riderId })
      .populate('driverId', 'name')
      .populate('vehicleId', 'vehicleType make model color plateNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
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

/**
 * Lists open requested rides matching the verified driver's active vehicle types.
 */
async function getAvailableRidesForDriver(driverUserId, { page = 1, limit = 10 }) {
  const activeVehicles = await Vehicle.find({ driverUserId, isActive: true });
  if (activeVehicles.length === 0) {
    throw new AppError('An active registered vehicle is required to view ride requests', 400);
  }

  const allowedVehicleTypes = [...new Set(activeVehicles.map((v) => v.vehicleType))];
  const filter = {
    status: RIDE_STATUS.REQUESTED,
    driverId: null,
    vehicleType: { $in: allowedVehicleTypes },
  };
  const skip = (page - 1) * limit;

  const [rides, total] = await Promise.all([
    Ride.find(filter)
      .populate('riderId', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Ride.countDocuments(filter),
  ]);

  return {
    rides: rides.map(formatDriverRide),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

/**
 * Lists rides assigned to the authenticated verified driver, plus any currently active ride.
 */
async function getDriverRides(driverUserId, { page = 1, limit = 10 }) {
  const skip = (page - 1) * limit;

  const [activeRideDoc, rides, total] = await Promise.all([
    Ride.findOne({ driverId: driverUserId, status: { $in: ACTIVE_RIDE_STATUSES } })
      .populate('riderId', 'name')
      .populate('vehicleId', 'vehicleType make model color plateNumber'),
    Ride.find({ driverId: driverUserId })
      .populate('riderId', 'name')
      .populate('vehicleId', 'vehicleType make model color plateNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Ride.countDocuments({ driverId: driverUserId }),
  ]);

  return {
    activeRide: activeRideDoc ? formatDriverRide(activeRideDoc) : null,
    rides: rides.map(formatDriverRide),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

/**
 * Atomically claims a requested ride for the authenticated verified driver.
 */
async function acceptRideRequest(driverUserId, rideId) {
  if (!mongoose.isValidObjectId(rideId)) {
    throw new AppError('Invalid ride ID', 400);
  }

  const existingActive = await Ride.findOne({
    driverId: driverUserId,
    status: { $in: ACTIVE_RIDE_STATUSES },
  });
  if (existingActive) {
    throw new AppError('You already have an active ride in progress', 409);
  }

  const [rideMeta, activeVehicles] = await Promise.all([
    Ride.findById(rideId).select('vehicleType status driverId'),
    Vehicle.find({ driverUserId, isActive: true }),
  ]);

  if (!rideMeta) {
    throw new AppError('Ride request not found', 404);
  }

  if (activeVehicles.length === 0) {
    throw new AppError('An active registered vehicle is required to accept rides', 400);
  }

  const matchingVehicle = activeVehicles.find(
    (vehicle) => vehicle.vehicleType === rideMeta.vehicleType
  );
  if (!matchingVehicle) {
    throw new AppError(
      `Your active vehicle does not match this ${rideMeta.vehicleType} ride request`,
      403
    );
  }

  // Atomic conditional update ensures only one driver can accept a requested ride
  const acceptedRide = await Ride.findOneAndUpdate(
    {
      _id: rideId,
      status: RIDE_STATUS.REQUESTED,
      driverId: null,
    },
    {
      $set: {
        driverId: driverUserId,
        vehicleId: matchingVehicle._id,
        status: RIDE_STATUS.ACCEPTED,
        acceptedAt: new Date(),
      },
    },
    { new: true }
  )
    .populate('riderId', 'name')
    .populate('vehicleId', 'vehicleType make model color plateNumber');

  if (!acceptedRide) {
    throw new AppError('This ride request has already been accepted or is no longer available', 409);
  }

  return formatDriverRide(acceptedRide);
}

/**
 * Advances or cancels an assigned ride following valid lifecycle transitions.
 */
async function updateRideStatusByDriver(
  driverUserId,
  rideId,
  { status: nextStatus, cancellationReason }
) {
  if (!mongoose.isValidObjectId(rideId)) {
    throw new AppError('Invalid ride ID', 400);
  }

  const ride = await Ride.findById(rideId);
  if (!ride) {
    throw new AppError('Ride not found', 404);
  }

  if (!ride.driverId || String(ride.driverId) !== String(driverUserId)) {
    throw new AppError('You are not authorized to update this ride', 403);
  }

  const allowedNext = VALID_DRIVER_TRANSITIONS[ride.status] || [];
  if (!allowedNext.includes(nextStatus)) {
    throw new AppError(
      `Invalid ride status transition from ${ride.status} to ${nextStatus}`,
      400
    );
  }

  const now = new Date();
  const updateSet = { status: nextStatus };

  if (nextStatus === RIDE_STATUS.ARRIVED) {
    updateSet.arrivedAt = now;
  } else if (nextStatus === RIDE_STATUS.IN_PROGRESS) {
    updateSet.startedAt = now;
  } else if (nextStatus === RIDE_STATUS.COMPLETED) {
    updateSet.completedAt = now;
    updateSet.finalFare = ride.estimatedFare;
  } else if (nextStatus === RIDE_STATUS.CANCELLED) {
    updateSet.cancelledAt = now;
    updateSet.cancelledBy = 'driver';
    updateSet.cancellationReason = cancellationReason || 'Cancelled by driver';
  }

  const updatedRide = await Ride.findOneAndUpdate(
    {
      _id: rideId,
      driverId: driverUserId,
      status: ride.status,
    },
    { $set: updateSet },
    { new: true }
  )
    .populate('riderId', 'name')
    .populate('vehicleId', 'vehicleType make model color plateNumber');

  if (!updatedRide) {
    throw new AppError('Ride status changed concurrently; please refresh and try again', 409);
  }

  if (nextStatus === RIDE_STATUS.COMPLETED) {
    await DriverProfile.updateOne(
      { userId: driverUserId },
      { $inc: { totalCompletedRides: 1 } }
    );
  }

  return formatDriverRide(updatedRide);
}

module.exports = {
  formatSafeRide,
  formatDriverRide,
  estimateRideFare,
  createRideRequest,
  getRiderRides,
  getAvailableRidesForDriver,
  getDriverRides,
  acceptRideRequest,
  updateRideStatusByDriver,
};
