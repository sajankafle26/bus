import { Trip } from "@/models/Trip";

/**
 * Check if a user is assigned as a driver (primary or secondary) to a trip.
 * Returns the trip if found, null otherwise.
 */
export async function getTripForDriver(tripId: string, userId: string) {
  const trip = await Trip.findById(tripId).lean();
  if (!trip) return null;

  const driverId = trip.driverId?.toString();
  const secondaryId = trip.secondaryDriverId?.toString();

  if (driverId === userId || secondaryId === userId) {
    return trip;
  }

  return null;
}

/**
 * Check if a user is the PRIMARY driver of a trip.
 * Primary driver has full control (start/stop trip).
 */
export async function isPrimaryDriver(tripId: string, userId: string): Promise<boolean> {
  const trip = await Trip.findById(tripId).lean();
  if (!trip) return false;
  return trip.driverId?.toString() === userId;
}

/**
 * Check if a user is assigned as ANY driver (primary or secondary) to a trip.
 */
export async function isAssignedDriver(tripId: string, userId: string): Promise<boolean> {
  const trip = await Trip.findById(tripId).lean();
  if (!trip) return false;
  return (
    trip.driverId?.toString() === userId ||
    trip.secondaryDriverId?.toString() === userId
  );
}
