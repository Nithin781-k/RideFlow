const { z } = require('zod');
const { ROLES, VEHICLE_TYPES, PAYMENT_METHODS } = require('../config/constants');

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

module.exports = {
  registerSchema,
  loginSchema,
  rideEstimateSchema,
  createRideSchema,
  myRidesQuerySchema,
};
