import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { TrackingLocation } from "@/models/TrackingLocation";
import { Trip } from "@/models/Trip";
import { Booking } from "@/models/Booking";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ tripId: string }> }
) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { tripId } = await params;

    if (!tripId) {
      return NextResponse.json(
        { error: "tripId is required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Get trip info
    const trip = await Trip.findById(tripId)
      .populate("routeId", "from to stops distanceKm estimatedMinutes")
      .populate("vehicleId", "name plateNo type operatorId")
      .lean();

    if (!trip) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 });
    }

    const role = authUser?.role;
    
    // Authorization Check
    if (role === "passenger") {
      const hasBooking = await Booking.exists({ userId: authUser?.id, tripId });
      if (!hasBooking) {
        return NextResponse.json({ error: "You do not have a ticket for this bus." }, { status: 403 });
      }
    } else if (role === "operator") {
      const operatorId = (trip.vehicleId as any).operatorId?.toString();
      if (operatorId !== authUser?.id) {
        return NextResponse.json({ error: "You don't operate this vehicle." }, { status: 403 });
      }
    }

    // Get the latest location
    const latestLocation = await TrackingLocation.findOne({ tripId })
      .sort({ timestamp: -1 })
      .lean();

    // Get location history (last 50 points for route trail)
    const locationHistory = await TrackingLocation.find({ tripId })
      .sort({ timestamp: -1 })
      .limit(50)
      .lean();

    return NextResponse.json({
      success: true,
      trip,
      location: latestLocation,
      history: locationHistory.reverse(),
    });
  } catch (error: any) {
    console.error("Get location error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
