import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";
import { Trip } from "@/models/Trip";
import { User } from "@/models/User";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";
import "@/models/Route";
import "@/models/Vehicle";

export const dynamic = "force-dynamic";

/**
 * GET /api/driver/manifest?tripId=xxx
 *
 * Returns passenger manifest for a trip assigned to the current driver.
 * Includes boarding status for each booking.
 */
export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const driverId = authUser?.id;
    const tripId = request.nextUrl.searchParams.get("tripId");

    if (!tripId) {
      return NextResponse.json({ error: "tripId is required" }, { status: 400 });
    }

    await connectDB();

    // Verify trip is assigned to this driver (primary or secondary)
    const trip = await Trip.findById(tripId)
      .populate("routeId", "from to stops")
      .populate("vehicleId", "name plateNo type totalSeats seatLayout")
      .populate("driverId", "name")
      .populate("secondaryDriverId", "name")
      .lean() as {
        _id: string;
        driverId?: { toString(): string; name?: string };
        secondaryDriverId?: { toString(): string; name?: string };
        routeId: { from: string; to: string; stops: Array<{ city: string }> } | null;
        vehicleId: { _id: string; name: string; plateNo: string; type: string; totalSeats: number; seatLayout: string } | null;
        date: string;
        departureTime: string;
        status: string;
      } | null;

    if (!trip) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 });
    }

    const isPrimary = trip.driverId?.toString() === driverId;
    const isSecondary = trip.secondaryDriverId?.toString() === driverId;

    if (!isPrimary && !isSecondary) {
      return NextResponse.json({ error: "This trip is not assigned to you" }, { status: 403 });
    }

    // Verify driver can only access manifest for their assigned vehicle
    const driver = await User.findById(driverId).select("vehicleId").lean();
    if (driver?.vehicleId && trip.vehicleId && trip.vehicleId._id?.toString() !== driver.vehicleId.toString()) {
      return NextResponse.json({ error: "You can only view manifest for your assigned bus" }, { status: 403 });
    }

    // Get all confirmed bookings for this trip
    const bookings = await Booking.find({
      tripId,
      status: "confirmed",
    })
      .select("bookingRef passengers seats boardingPoint droppingPoint totalAmount paymentMethod paymentStatus boarded boardedAt")
      .sort({ "passengers.seat": 1 })
      .lean();

    // Build manifest: flatten passengers with their booking info
    const manifest: Array<{
      bookingRef: string;
      name: string;
      age: number;
      gender: string;
      seat: string;
      boardingPoint: string;
      droppingPoint: string;
      totalAmount: number;
      paymentMethod: string;
      paymentStatus: string;
      boarded: boolean;
      boardedAt: Date | null;
    }> = [];

    for (const booking of bookings) {
      for (const passenger of booking.passengers as Array<{
        name: string;
        age: number;
        gender: string;
        seat: string;
      }>) {
        manifest.push({
          bookingRef: booking.bookingRef,
          name: passenger.name,
          age: passenger.age,
          gender: passenger.gender,
          seat: passenger.seat,
          boardingPoint: booking.boardingPoint,
          droppingPoint: booking.droppingPoint,
          totalAmount: booking.totalAmount,
          paymentMethod: booking.paymentMethod,
          paymentStatus: booking.paymentStatus,
          boarded: booking.boarded || false,
          boardedAt: booking.boardedAt || null,
        });
      }
    }

    // Sort by seat
    manifest.sort((a, b) => a.seat.localeCompare(b.seat));

    const totalPassengers = manifest.length;
    const boardedCount = manifest.filter((p) => p.boarded).length;

    return NextResponse.json({
      success: true,
      trip: {
        _id: trip._id,
        route: trip.routeId,
        vehicle: trip.vehicleId,
        date: trip.date,
        departureTime: trip.departureTime,
        status: trip.status,
      },
      manifest,
      stats: {
        totalPassengers,
        boardedCount,
        pendingCount: totalPassengers - boardedCount,
      },
    });
  } catch (error: unknown) {
    console.error("Driver manifest error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
