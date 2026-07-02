// Barrel file – importing this ensures every Mongoose model is registered.
// Import this file in any API route or page that uses .populate() so the
// referenced model schemas are available to Mongoose at runtime.

export { User } from "./User";
export { Vehicle } from "./Vehicle";
export { Route } from "./Route";
export { Trip } from "./Trip";
export { Booking } from "./Booking";
export { Payment } from "./Payment";
export { TrackingLocation } from "./TrackingLocation";
