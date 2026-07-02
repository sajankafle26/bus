import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Trip } from "@/models/Trip";
import { TrackingLocation } from "@/models/TrackingLocation";
import { User } from "@/models/User";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";
import "@/models/User";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { tripId, lat, lng } = await request.json();

    if (!tripId || lat == null || lng == null) {
      return Response.json(
        { error: "tripId, lat, and lng are required" },
        { status: 400 }
      );
    }

    await connectDB();

    const trip = await Trip.findById(tripId);
    if (!trip) {
      return Response.json({ error: "Trip not found" }, { status: 404 });
    }

    // Verify driver is assigned to this trip
    const userId = authUser?.id;
    const isPrimary = trip.driverId?.toString() === userId;
    const isSecondary = trip.secondaryDriverId?.toString() === userId;

    if (!isPrimary && !isSecondary) {
      return Response.json(
        { error: "This trip is not assigned to you" },
        { status: 403 }
      );
    }

    // Verify driver can only operate their assigned vehicle
    const driver = await User.findById(userId).select("vehicleId").lean();
    if (driver?.vehicleId && trip.vehicleId?.toString() !== driver.vehicleId.toString()) {
      return Response.json(
        { error: "You can only operate your assigned bus" },
        { status: 403 }
      );
    }

    // Update trip status to on_route
    trip.status = "on_route";
    // Only primary driver is set as the main driverId if not already set
    if (!trip.driverId) {
      trip.driverId = userId;
    }
    await trip.save();

    // Save initial location
    await TrackingLocation.create({
      tripId,
      driverId: userId,
      lat,
      lng,
      speed: 0,
      heading: 0,
    });

    return Response.json({
      success: true,
      message: "Journey started",
      tripId: trip._id,
    });
  } catch (error: unknown) {
    console.error("Start tracking error:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
