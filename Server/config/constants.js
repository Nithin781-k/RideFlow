const ROLES = Object.freeze({
  RIDER: 'rider',
  DRIVER: 'driver',
  BUS_OPERATOR: 'bus_operator',
  ADMIN: 'admin',
});

const PUBLIC_REGISTER_ROLES = Object.freeze([
  ROLES.RIDER,
  ROLES.DRIVER,
  ROLES.BUS_OPERATOR,
]);

const VERIFICATION_STATUS = Object.freeze({
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
});

const VEHICLE_TYPES = Object.freeze({
  BIKE: 'bike',
  AUTO: 'auto',
  CAB: 'cab',
});

const RIDE_STATUS = Object.freeze({
  REQUESTED: 'requested',
  ACCEPTED: 'accepted',
  ARRIVED: 'arrived',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
});

const BUS_TYPES = Object.freeze({
  STANDARD: 'standard',
  AC: 'ac',
  SLEEPER: 'sleeper',
  SEMI_SLEEPER: 'semi_sleeper',
});

const SCHEDULE_STATUS = Object.freeze({
  SCHEDULED: 'scheduled',
  BOARDING: 'boarding',
  DEPARTED: 'departed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
});

const BUS_BOOKING_STATUS = Object.freeze({
  PENDING_PAYMENT: 'pending_payment',
  CONFIRMED: 'confirmed',
  EXPIRED: 'expired',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
});

const SEAT_RESERVATION_STATUS = Object.freeze({
  HELD: 'held',
  BOOKED: 'booked',
});

const PAYMENT_BOOKING_TYPES = Object.freeze({
  RIDE: 'ride',
  BUS_BOOKING: 'bus_booking',
});

const PAYMENT_METHODS = Object.freeze({
  CASH: 'cash',
  SIMULATED_ONLINE: 'simulated_online',
});

const PAYMENT_STATUS = Object.freeze({
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  REFUNDED: 'refunded',
});

// Temporary bus seat hold duration before unpaid reservation expires
const SEAT_HOLD_MINUTES = 5;
const SEAT_HOLD_MS = SEAT_HOLD_MINUTES * 60 * 1000;

const CURRENCY = 'INR';

// Configurable sample local-ride fare rates (in INR)
const FARE_RATES = Object.freeze({
  [VEHICLE_TYPES.BIKE]: Object.freeze({ baseFare: 20, perKmRate: 8, minimumFare: 25 }),
  [VEHICLE_TYPES.AUTO]: Object.freeze({ baseFare: 30, perKmRate: 12, minimumFare: 35 }),
  [VEHICLE_TYPES.CAB]: Object.freeze({ baseFare: 50, perKmRate: 18, minimumFare: 65 }),
});

const AUTH_COOKIE_NAME = 'rideflow_token';
const CSRF_COOKIE_NAME = 'csrf_token';
const CSRF_HEADER_NAME = 'x-csrf-token';

module.exports = {
  ROLES,
  PUBLIC_REGISTER_ROLES,
  VERIFICATION_STATUS,
  VEHICLE_TYPES,
  RIDE_STATUS,
  BUS_TYPES,
  SCHEDULE_STATUS,
  BUS_BOOKING_STATUS,
  SEAT_RESERVATION_STATUS,
  PAYMENT_BOOKING_TYPES,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
  SEAT_HOLD_MINUTES,
  SEAT_HOLD_MS,
  CURRENCY,
  FARE_RATES,
  AUTH_COOKIE_NAME,
  CSRF_COOKIE_NAME,
  CSRF_HEADER_NAME,
};
