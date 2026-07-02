import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Trip } from "@/models/Trip";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";
import "@/models/Route";
import "@/models/Vehicle";

export const dynamic = "force-dynamic";

/**
 * GET /api/counter/trips?date=YYYY-MM-DD
 *
 * Returns all scheduled/boarding trips for a given date.
 * Counter agents use this to select a trip for walk-in booking.
 */
export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const date = request.nextUrl.searchParams.get("date") || new Date().toISOString().slice(0, 10);

    await connectDB();

    const trips = await Trip.find({
      date,
      status: { $in: ["scheduled", "boarding"] },
    })
      .populate("routeId", "from to stops distanceKm estimatedMinutes")
      .populate("vehicleId", "name plateNo type totalSeats seatLayout")
      .populate("operatorId", "name")
      .sort({ departureTime: 1 })
      .lean();

    return NextResponse.json({ success: true, trips });
  } catch (error: unknown) {
    console.error("Counter trips error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
