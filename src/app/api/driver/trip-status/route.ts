import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Trip } from "@/models/Trip";
import { User } from "@/models/User";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";

export const dynamic = "force-dynamic";

/**
 * POST /api/driver/trip-status
 *
 * Manually update trip status (offline fallback when GPS is unavailable).
 * Only primary driver can start/end trip. Both drivers can set boarding.
 *
 * Body: { tripId, status: "boarding" | "on_route" | "completed" }
 */
export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const driverId = authUser?.id;
    const { tripId, status } = await request.json();

    if (!tripId || !status) {
      return NextResponse.json(
        { error: "tripId and status are required" },
        { status: 400 }
      );
    }

    const allowedStatuses = ["boarding", "on_route", "completed"];
    if (!allowedStatuses.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Allowed: ${allowedStatuses.join(", ")}` },
        { status: 400 }
      );
    }

    await connectDB();

    const trip = await Trip.findById(tripId);
    if (!trip) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 });
    }

    // Verify driver assignment
    const isPrimary = trip.driverId?.toString() === driverId;
    const isSecondary = trip.secondaryDriverId?.toString() === driverId;

    if (!isPrimary && !isSecondary) {
      return NextResponse.json(
        { error: "This trip is not assigned to you" },
        { status: 403 }
      );
    }

    // Verify driver can only operate their assigned vehicle
    const driver = await User.findById(driverId).select("vehicleId").lean();
    if (driver?.vehicleId && trip.vehicleId?.toString() !== driver.vehicleId.toString()) {
      return NextResponse.json(
        { error: "You can only operate your assigned bus" },
        { status: 403 }
      );
    }

    // Only primary driver can start trip or mark completed
    if ((status === "on_route" || status === "completed") && !isPrimary) {
      return NextResponse.json(
        { error: "Only the primary driver can start or complete the trip" },
        { status: 403 }
      );
    }

    // Validate status transitions
    const validTransitions: Record<string, string[]> = {
      scheduled: ["boarding"],
      boarding: ["on_route", "completed"],
      on_route: ["completed"],
    };

    const allowed = validTransitions[trip.status] || [];
    if (!allowed.includes(status)) {
      return NextResponse.json(
        { error: `Cannot transition from "${trip.status}" to "${status}". Allowed: ${allowed.join(", ") || "none"}` },
        { status: 400 }
      );
    }

    trip.status = status as "boarding" | "on_route" | "completed";
    if (status === "on_route" && !trip.driverId) {
      trip.driverId = driverId;
    }
    await trip.save();

    return NextResponse.json({
      success: true,
      message: `Trip status updated to "${status}"`,
      trip: {
        _id: trip._id,
        status: trip.status,
      },
    });
  } catch (error: unknown) {
    console.error("Update trip status error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
