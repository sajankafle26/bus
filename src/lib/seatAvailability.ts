import { Booking } from "@/models/Booking";
import { connectDB } from "@/lib/db";

/**
 * Build the full ordered stop list for a route, including the origin and destination.
 * e.g. Route: Janakpur → Kathmandu with stops [Dhalkebar, Bardibas, Chandrapur]
 * Returns: ["Janakpur", "Dhalkebar", "Bardibas", "Chandrapur", "Kathmandu"]
 */
export function buildStopList(route: {
  from: string;
  to: string;
  stops?: Array<{ city: string }>;
}): string[] {
  const stops = (route.stops || []).map((s) => s.city);
  return [route.from, ...stops, route.to];
}

/**
 * Check whether two segments [startA, endA) overlap with [startB, endB)
 * using stop indices. Overlap means a passenger is physically ON the bus
 * during the same portion of the road.
 */
export function segmentsOverlap(
  startA: number,
  endA: number,
  startB: number,
  endB: number
): boolean {
  return Math.max(startA, startB) < Math.min(endA, endB);
}

/**
 * Given a trip and the requesting passenger's boarding/dropping points,
 * return the set of seats that are already occupied for that specific segment.
 *
 * A seat is occupied on a segment if at least one CONFIRMED booking for
 * that trip reserves the seat AND the booking's segment overlaps with ours.
 */
export async function getOccupiedSeatsForSegment(
  tripId: string,
  boardingPoint: string,
  droppingPoint: string,
  stopList: string[]
): Promise<Set<string>> {
  await connectDB();

  const reqStart = stopList.indexOf(boardingPoint);
  const reqEnd = stopList.indexOf(droppingPoint);

  // Invalid segment — return empty
  if (reqStart === -1 || reqEnd === -1 || reqStart >= reqEnd) {
    return new Set<string>();
  }

  // Fetch all CONFIRMED or PENDING bookings for this trip
  const bookings = await Booking.find({
    tripId,
    status: { $in: ["confirmed", "pending"] },
    paymentStatus: { $in: ["paid", "pending"] },
  })
    .select("seats boardingPoint droppingPoint")
    .lean();

  const occupied = new Set<string>();

  for (const booking of bookings) {
    const existStart = stopList.indexOf(booking.boardingPoint as string);
    const existEnd = stopList.indexOf(booking.droppingPoint as string);

    if (existStart === -1 || existEnd === -1) continue;

    // Check overlap
    if (segmentsOverlap(reqStart, reqEnd, existStart, existEnd)) {
      for (const seat of booking.seats as string[]) {
        occupied.add(seat);
      }
    }
  }

  return occupied;
}

/**
 * Check if specific seats are free for a given segment before creating a booking.
 * Returns an array of seats that are already taken (should be empty for success).
 */
export async function checkSeatsForSegment(
  tripId: string,
  seats: string[],
  boardingPoint: string,
  droppingPoint: string,
  stopList: string[]
): Promise<string[]> {
  const occupied = await getOccupiedSeatsForSegment(
    tripId,
    boardingPoint,
    droppingPoint,
    stopList
  );

  return seats.filter((s) => occupied.has(s));
}

/**
 * Calculate the proportional price for a partial segment vs the full route.
 * Uses stop-index distances as a proxy for actual distances.
 */
export function calculateSegmentPrice(
  fullPrice: number,
  boardingPoint: string,
  droppingPoint: string,
  stopList: string[]
): number {
  const reqStart = stopList.indexOf(boardingPoint);
  const reqEnd = stopList.indexOf(droppingPoint);
  const totalStops = stopList.length - 1;

  if (reqStart === -1 || reqEnd === -1 || totalStops === 0) return fullPrice;

  const segmentStops = reqEnd - reqStart;
  const ratio = segmentStops / totalStops;

  // Round to nearest 50 NPR
  return Math.round((fullPrice * ratio) / 50) * 50;
}
