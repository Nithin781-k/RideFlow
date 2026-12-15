const mongoose = require('mongoose');
const DriverProfile = require('../models/DriverProfile');
const Vehicle = require('../models/Vehicle');
const AppError = require('../utils/AppError');
const { ROLES, VERIFICATION_STATUS } = require('../config/constants');

function maskLicenseNumber(license) {
  if (!license || license.length <= 4) return '****';
  return `${'*'.repeat(license.length - 4)}${license.slice(-4)}`;
}

function formatSafeDriverProfile(profile) {
  if (!profile) return null;
  return {
    id: profile._id,
    userId: profile.userId,
    licenseNumberMasked: maskLicenseNumber(profile.licenseNumber),
    licenseExpiry: profile.licenseExpiry,
    verificationStatus: profile.verificationStatus,
    rejectionReason: profile.rejectionReason,
    verifiedAt: profile.verifiedAt,
    isAvailable: profile.isAvailable,
    ratingAverage: profile.ratingAverage,
    totalCompletedRides: profile.totalCompletedRides,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

function formatSafeVehicle(vehicle) {
  if (!vehicle) return null;
  return {
    id: vehicle._id,
    driverProfileId: vehicle.driverProfileId,
    driverUserId: vehicle.driverUserId,
    vehicleType: vehicle.vehicleType,
    make: vehicle.make,
    model: vehicle.model,
    color: vehicle.color,
    plateNumber: vehicle.plateNumber,
    seatCapacity: vehicle.seatCapacity,
    isActive: vehicle.isActive,
    createdAt: vehicle.createdAt,
    updatedAt: vehicle.updatedAt,
  };
}

/**
 * Submits a driver licence + vehicle application with initial pending status.
 */
async function applyAsDriver(user, { licenseNumber, licenseExpiry, vehicle }) {
  if (![ROLES.RIDER, ROLES.DRIVER].includes(user.role)) {
    throw new AppError('Only rider accounts can apply to become a driver', 403);
  }

  const existingProfile = await DriverProfile.findOne({ userId: user._id });
  if (existingProfile) {
    throw new AppError('You have already submitted a driver application', 409);
  }

  const [duplicateLicense, duplicatePlate] = await Promise.all([
    DriverProfile.findOne({ licenseNumber }),
    Vehicle.findOne({ plateNumber: vehicle.plateNumber }),
  ]);

  if (duplicateLicense) {
    throw new AppError('A driver application with this license number already exists', 409);
  }
  if (duplicatePlate) {
    throw new AppError('A vehicle with this plate number is already registered', 409);
  }

  const session = await mongoose.startSession();
  let createdProfile;
  let createdVehicle;

  try {
    await session.withTransaction(async () => {
      const [profileDoc] = await DriverProfile.create(
        [
          {
            userId: user._id,
            licenseNumber,
            licenseExpiry,
            verificationStatus: VERIFICATION_STATUS.PENDING,
            isAvailable: false,
          },
        ],
        { session }
      );

      const [vehicleDoc] = await Vehicle.create(
        [
          {
            driverProfileId: profileDoc._id,
            driverUserId: user._id,
            vehicleType: vehicle.vehicleType,
            make: vehicle.make,
            model: vehicle.model,
            color: vehicle.color,
            plateNumber: vehicle.plateNumber,
            seatCapacity: vehicle.seatCapacity,
            isActive: true,
          },
        ],
        { session }
      );

      createdProfile = profileDoc;
      createdVehicle = vehicleDoc;
    });
  } finally {
    await session.endSession();
  }

  return {
    profile: formatSafeDriverProfile(createdProfile),
    vehicle: formatSafeVehicle(createdVehicle),
  };
}

/**
 * Returns the authenticated user's driver profile (if any) and vehicles.
 */
async function getMyDriverProfile(userId) {
  const [profile, vehicles] = await Promise.all([
    DriverProfile.findOne({ userId }),
    Vehicle.find({ driverUserId: userId }).sort({ createdAt: -1 }),
  ]);

  return {
    profile: formatSafeDriverProfile(profile),
    vehicles: vehicles.map(formatSafeVehicle),
  };
}

/**
 * Toggles availability for an already-verified driver with an active vehicle.
 */
async function updateDriverAvailability(userId, isAvailable) {
  if (isAvailable) {
    const activeVehicle = await Vehicle.findOne({ driverUserId: userId, isActive: true });
    if (!activeVehicle) {
      throw new AppError('An active registered vehicle is required to go available', 400);
    }
  }

  const updated = await DriverProfile.findOneAndUpdate(
    { userId, verificationStatus: VERIFICATION_STATUS.VERIFIED },
    { $set: { isAvailable } },
    { new: true }
  );

  if (!updated) {
    throw new AppError('Verified driver profile not found', 403);
  }

  return formatSafeDriverProfile(updated);
}

module.exports = {
  formatSafeDriverProfile,
  formatSafeVehicle,
  applyAsDriver,
  getMyDriverProfile,
  updateDriverAvailability,
};
