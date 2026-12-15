const mongoose = require('mongoose');
const DriverProfile = require('../models/DriverProfile');
const Vehicle = require('../models/Vehicle');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { ROLES, VERIFICATION_STATUS } = require('../config/constants');
const { formatSafeDriverProfile, formatSafeVehicle } = require('./driverService');

/**
 * Lists driver applications for admin review with applicant user & vehicle metadata.
 */
async function listDriverApplications({ status, page = 1, limit = 10 }) {
  const filter = {};
  if (status) {
    filter.verificationStatus = status;
  }

  const skip = (page - 1) * limit;

  const [profiles, total] = await Promise.all([
    DriverProfile.find(filter)
      .populate('userId', 'name email phone role isActive')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    DriverProfile.countDocuments(filter),
  ]);

  const profileIds = profiles.map((p) => p._id);
  const vehicles = profileIds.length
    ? await Vehicle.find({ driverProfileId: { $in: profileIds } })
    : [];

  const vehiclesByProfile = new Map();
  for (const v of vehicles) {
    const key = String(v.driverProfileId);
    if (!vehiclesByProfile.has(key)) vehiclesByProfile.set(key, []);
    vehiclesByProfile.get(key).push(formatSafeVehicle(v));
  }

  const applications = profiles.map((profile) => {
    const safeProfile = formatSafeDriverProfile(profile);
    const applicant =
      profile.userId && typeof profile.userId === 'object'
        ? {
            id: profile.userId._id,
            name: profile.userId.name,
            email: profile.userId.email,
            phone: profile.userId.phone,
            role: profile.userId.role,
            isActive: profile.userId.isActive,
          }
        : null;

    return {
      ...safeProfile,
      applicant,
      vehicles: vehiclesByProfile.get(String(profile._id)) || [],
    };
  });

  return {
    applications,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

/**
 * Approves or rejects a driver application. Approval promotes User.role from rider -> driver.
 */
async function verifyDriverApplication(adminUserId, driverProfileId, { status, rejectionReason }) {
  if (!mongoose.isValidObjectId(driverProfileId)) {
    throw new AppError('Invalid driver profile ID', 400);
  }

  const session = await mongoose.startSession();
  let updatedProfile;
  let updatedUser;

  try {
    await session.withTransaction(async () => {
      const profile = await DriverProfile.findById(driverProfileId).session(session);
      if (!profile) {
        throw new AppError('Driver application not found', 404);
      }

      if (String(profile.userId) === String(adminUserId)) {
        throw new AppError('Administrators cannot verify their own driver application', 403);
      }

      const applicantUser = await User.findById(profile.userId).session(session);
      if (!applicantUser) {
        throw new AppError('Applicant user account not found', 404);
      }

      if (status === VERIFICATION_STATUS.VERIFIED) {
        if (!applicantUser.isActive) {
          throw new AppError('Cannot approve a suspended user account', 409);
        }

        if (![ROLES.RIDER, ROLES.DRIVER].includes(applicantUser.role)) {
          throw new AppError(
            `Cannot promote user with role "${applicantUser.role}" to driver`,
            409
          );
        }

        // Promote rider -> driver atomically; fail transaction if update does not apply
        updatedUser = await User.findOneAndUpdate(
          { _id: profile.userId, role: { $in: [ROLES.RIDER, ROLES.DRIVER] } },
          { $set: { role: ROLES.DRIVER } },
          { returnDocument: 'after', session }
        );

        if (!updatedUser) {
          throw new AppError('Failed to promote applicant user account to driver', 409);
        }
      } else {
        updatedUser = applicantUser;
      }

      profile.verificationStatus = status;
      profile.verifiedAt = new Date();
      profile.verifiedBy = adminUserId;
      profile.rejectionReason =
        status === VERIFICATION_STATUS.REJECTED ? rejectionReason || 'Application rejected' : null;

      if (status === VERIFICATION_STATUS.REJECTED) {
        profile.isAvailable = false;
      }

      await profile.save({ session });
      updatedProfile = profile;
    });
  } finally {
    await session.endSession();
  }

  const vehicles = await Vehicle.find({ driverProfileId: updatedProfile._id });

  return {
    profile: formatSafeDriverProfile(updatedProfile),
    user: updatedUser ? updatedUser.toJSON() : null,
    vehicles: vehicles.map(formatSafeVehicle),
  };
}

module.exports = {
  listDriverApplications,
  verifyDriverApplication,
};
