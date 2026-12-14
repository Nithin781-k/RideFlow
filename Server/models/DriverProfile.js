const mongoose = require('mongoose');
const { VERIFICATION_STATUS } = require('../config/constants');

const driverProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      unique: true,
    },
    licenseNumber: {
      type: String,
      required: [true, 'Driver license number is required'],
      unique: true,
      trim: true,
      uppercase: true,
      minlength: [5, 'License number must be at least 5 characters'],
      maxlength: [40, 'License number cannot exceed 40 characters'],
    },
    licenseExpiry: {
      type: Date,
      required: [true, 'License expiry date is required'],
    },
    verificationStatus: {
      type: String,
      enum: {
        values: Object.values(VERIFICATION_STATUS),
        message: 'Verification status {VALUE} is not supported',
      },
      default: VERIFICATION_STATUS.PENDING,
    },
    rejectionReason: {
      type: String,
      trim: true,
      maxlength: [300, 'Rejection reason cannot exceed 300 characters'],
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    isAvailable: {
      type: Boolean,
      default: false,
    },
    ratingAverage: {
      type: Number,
      default: 0,
      min: [0, 'Rating cannot be negative'],
      max: [5, 'Rating cannot exceed 5'],
    },
    totalCompletedRides: {
      type: Number,
      default: 0,
      min: [0, 'Completed rides cannot be negative'],
    },
  },
  {
    timestamps: true,
  }
);

driverProfileSchema.index({ verificationStatus: 1, isAvailable: 1 });

driverProfileSchema.pre('validate', function () {
  if (this.isAvailable && this.verificationStatus !== VERIFICATION_STATUS.VERIFIED) {
    this.invalidate('isAvailable', 'Driver must be verified before going available');
  }
});

module.exports = mongoose.model('DriverProfile', driverProfileSchema);
