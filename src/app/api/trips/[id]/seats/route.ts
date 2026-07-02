import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Trip } from "@/models/Trip";
import { auth } from "@/auth";
import "@/models/Route";
import "@/models/Vehicle";
import {
  buildStopList,
  getOccupiedSeatsForSegment,
  calculateSegmentPrice,
} from "@/lib/seatAvailability";
import { getLockedSeats } from "@/lib/seatLock";

export const dynamic = "force-dynamic";

/**
 * GET /api/trips/[id]/seats?boarding=Janakpur&dropping=Bardibas
 *
 * Returns:
 *   - stopList: the full ordered list of cities on this route
 *   - occupiedSeats: seats already booked for the requested segment
 *   - availableSeats: the complement
 *   - segmentPrice: proportional ticket price for this segment
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const boarding = request.nextUrl.searchParams.get("boarding");
    const dropping = request.nextUrl.searchParams.get("dropping");

    if (!boarding || !dropping) {
      return NextResponse.json(
        { error: "Missing boarding or dropping query parameters" },
        { status: 400 }
      );
    }

    await connectDB();

    const trip = await Trip.findById(id).populate("routeId").lean() as any;

    if (!trip) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 });
    }

    const route = trip.routeId as any;
    if (!route) {
      return NextResponse.json({ error: "Route not found" }, { status: 404 });
    }

    const stopList = buildStopList(route);

    // Validate that boarding / dropping are valid stops on this route
    if (!stopList.includes(boarding) || !stopList.includes(dropping)) {
      return NextResponse.json(
        {
          error: `Invalid boarding or dropping point for this route. Valid stops: ${stopList.join(", ")}`,
          stopList,
        },
        { status: 400 }
      );
    }

    if (stopList.indexOf(boarding) >= stopList.indexOf(dropping)) {
      return NextResponse.json(
        { error: "Boarding point must come before dropping point on the route." },
        { status: 400 }
      );
    }

    const occupiedSeats = await getOccupiedSeatsForSegment(
      id,
      boarding,
      dropping,
      stopList
    );

    // Also include seats that are temporarily locked by other users
    const lockedSeats = getLockedSeats(id);
    for (const seat of lockedSeats) {
      occupiedSeats.add(seat);
    }

    const segmentPrice = calculateSegmentPrice(
      trip.pricePerSeat,
      boarding,
      dropping,
      stopList
    );

    // Build seat list based on vehicle layout
    // For now use totalSeats to generate seat codes
    const totalSeats: number = trip.totalSeats;
    const seatLayout: string = trip.vehicleId?.seatLayout || "2x2";

    return NextResponse.json({
      success: true,
      stopList,
      boardingPoint: boarding,
      droppingPoint: dropping,
      occupiedSeats: Array.from(occupiedSeats),
      segmentPrice,
      fullPrice: trip.pricePerSeat,
      totalSeats,
      seatLayout,
    });
  } catch (error: any) {
    console.error("Seat availability error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
