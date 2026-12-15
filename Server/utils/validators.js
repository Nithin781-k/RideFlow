const { z } = require('zod');
const {
  ROLES,
  VEHICLE_TYPES,
  PAYMENT_METHODS,
  VERIFICATION_STATUS,
  RIDE_STATUS,
} = require('../config/constants');

const phoneRegex = /^\+?[0-9]{10,15}$/;

const registerSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name cannot exceed 80 characters'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address'),
  phone: z
    .string({ required_error: 'Phone number is required' })
    .trim()
    .regex(phoneRegex, 'Phone number must be 10 to 15 digits (optional leading +)'),
  password: z
    .string({ required_error: 'Password is required' })
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password cannot exceed 128 characters'),
  role: z
    .enum([ROLES.RIDER], {
      errorMap: () => ({
        message: 'Public registration is only allowed for rider accounts',
      }),
    })
    .optional()
    .default(ROLES.RIDER),
});

const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address'),
  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password is required'),
});

const rideLocationSchema = z.object({
  address: z
    .string({ required_error: 'Location address is required' })
    .trim()
    .min(3, 'Address must be at least 3 characters')
    .max(200, 'Address cannot exceed 200 characters'),
  lat: z
    .number({
      required_error: 'Latitude is required',
      invalid_type_error: 'Latitude must be a number',
    })
    .finite('Latitude must be a finite number')
    .min(-90, 'Latitude must be >= -90')
    .max(90, 'Latitude must be <= 90'),
  lng: z
    .number({
      required_error: 'Longitude is required',
      invalid_type_error: 'Longitude must be a number',
    })
    .finite('Longitude must be a finite number')
    .min(-180, 'Longitude must be >= -180')
    .max(180, 'Longitude must be <= 180'),
});

const rideVehicleTypeSchema = z.enum(
  [VEHICLE_TYPES.BIKE, VEHICLE_TYPES.AUTO, VEHICLE_TYPES.CAB],
  {
    errorMap: () => ({
      message: 'Vehicle type must be bike, auto, or cab',
    }),
  }
);

const rideEstimateSchema = z.object({
  pickupLocation: rideLocationSchema,
  dropoffLocation: rideLocationSchema,
  vehicleType: rideVehicleTypeSchema,
});

const createRideSchema = z.object({
  pickupLocation: rideLocationSchema,
  dropoffLocation: rideLocationSchema,
  vehicleType: rideVehicleTypeSchema,
  preferredPaymentMethod: z
    .enum([PAYMENT_METHODS.CASH, PAYMENT_METHODS.SIMULATED_ONLINE])
    .optional()
    .default(PAYMENT_METHODS.CASH),
});

const myRidesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
});

const driverApplicationSchema = z.object({
  licenseNumber: z
    .string({ required_error: 'License number is required' })
    .trim()
    .toUpperCase()
    .min(5, 'License number must be at least 5 characters')
    .max(40, 'License number cannot exceed 40 characters')
    .regex(/^[A-Z0-9-]+$/, 'License number may only contain letters, numbers, and hyphens'),
  licenseExpiry: z.coerce
    .date({
      required_error: 'License expiry date is required',
      invalid_type_error: 'Please provide a valid license expiry date',
    })
    .refine((date) => date > new Date(), {
      message: 'License expiry date must be in the future',
    }),
  vehicle: z.object({
    vehicleType: rideVehicleTypeSchema,
    make: z
      .string({ required_error: 'Vehicle make is required' })
      .trim()
      .min(2, 'Vehicle make must be at least 2 characters')
      .max(50, 'Vehicle make cannot exceed 50 characters'),
    model: z
      .string({ required_error: 'Vehicle model is required' })
      .trim()
      .min(1, 'Vehicle model is required')
      .max(50, 'Vehicle model cannot exceed 50 characters'),
    color: z
      .string({ required_error: 'Vehicle color is required' })
      .trim()
      .min(2, 'Vehicle color must be at least 2 characters')
      .max(30, 'Vehicle color cannot exceed 30 characters'),
    plateNumber: z
      .string({ required_error: 'Plate number is required' })
      .trim()
      .toUpperCase()
      .min(4, 'Plate number must be at least 4 characters')
      .max(20, 'Plate number cannot exceed 20 characters')
      .regex(/^[A-Z0-9-]+$/, 'Plate number may only contain letters, numbers, and hyphens'),
    seatCapacity: z.coerce
      .number({ required_error: 'Seat capacity is required' })
      .int('Seat capacity must be a whole number')
      .min(1, 'Seat capacity must be at least 1')
      .max(6, 'Seat capacity cannot exceed 6'),
  }),
});

const driverAvailabilitySchema = z.object({
  isAvailable: z.boolean({
    required_error: 'isAvailable boolean is required',
    invalid_type_error: 'isAvailable must be a boolean',
  }),
});

const adminDriverListQuerySchema = z.object({
  status: z
    .enum([
      VERIFICATION_STATUS.PENDING,
      VERIFICATION_STATUS.VERIFIED,
      VERIFICATION_STATUS.REJECTED,
    ])
    .optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
});

const verifyDriverSchema = z
  .object({
    status: z.enum([VERIFICATION_STATUS.VERIFIED, VERIFICATION_STATUS.REJECTED], {
      errorMap: () => ({ message: 'Verification status must be verified or rejected' }),
    }),
    rejectionReason: z
      .string()
      .trim()
      .max(300, 'Rejection reason cannot exceed 300 characters')
      .optional(),
  })
  .refine(
    (data) =>
      data.status !== VERIFICATION_STATUS.REJECTED ||
      (typeof data.rejectionReason === 'string' && data.rejectionReason.length >= 3),
    {
      message: 'Rejection reason (at least 3 characters) is required when rejecting',
      path: ['rejectionReason'],
    }
  );

const driverRideStatusSchema = z.object({
  status: z.enum(
    [
      RIDE_STATUS.ARRIVED,
      RIDE_STATUS.IN_PROGRESS,
      RIDE_STATUS.COMPLETED,
      RIDE_STATUS.CANCELLED,
    ],
    {
      errorMap: () => ({
        message: 'Status must be arrived, in_progress, completed, or cancelled',
      }),
    }
  ),
  cancellationReason: z
    .string()
    .trim()
    .max(300, 'Cancellation reason cannot exceed 300 characters')
    .optional(),
});

module.exports = {
  registerSchema,
  loginSchema,
  rideEstimateSchema,
  createRideSchema,
  myRidesQuerySchema,
  driverApplicationSchema,
  driverAvailabilitySchema,
  adminDriverListQuerySchema,
  verifyDriverSchema,
  driverRideStatusSchema,
};
