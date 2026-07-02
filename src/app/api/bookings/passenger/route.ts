import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";
import { Trip } from "@/models/Trip";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";
import "@/models/Route";
import "@/models/Vehicle";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const bookings = await Booking.find({ userId: authUser?.id })
      .populate({
        path: "tripId",
        populate: [
          { path: "routeId", select: "from to date departureTime stops distanceKm estimatedMinutes" },
          { path: "vehicleId", select: "name plateNo type operatorId", populate: { path: "operatorId", select: "name" } }
        ]
      })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ success: true, bookings });
  } catch (error: any) {
    console.error("Get passenger bookings error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
