import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";
import { Trip } from "@/models/Trip";
import { User } from "@/models/User";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";

export const dynamic = "force-dynamic";

/**
 * POST /api/driver/boarding
 *
 * Mark a passenger as boarded. Both primary and secondary drivers can board.
 *   - seat: "A1" (tap on seat in manifest)
 *   - bookingRef: "SN-20260624-XXXX" (QR scan or manual entry)
 *
 * Body: { tripId, seat?, bookingRef? }
 */
export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const driverId = authUser?.id;
    const { tripId, seat, bookingRef } = await request.json();

    if (!tripId) {
      return NextResponse.json({ error: "tripId is required" }, { status: 400 });
    }

    if (!seat && !bookingRef) {
      return NextResponse.json(
        { error: "Provide seat (e.g. A1) or bookingRef to mark boarding" },
        { status: 400 }
      );
    }

    await connectDB();

    // Verify trip is assigned to this driver (primary or secondary)
    const trip = await Trip.findById(tripId).lean() as {
      driverId?: { toString(): string };
      secondaryDriverId?: { toString(): string };
      vehicleId?: { toString(): string };
    } | null;
    if (!trip) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 });
    }

    const isPrimary = trip.driverId?.toString() === driverId;
    const isSecondary = trip.secondaryDriverId?.toString() === driverId;

    if (!isPrimary && !isSecondary) {
      return NextResponse.json({ error: "This trip is not assigned to you" }, { status: 403 });
    }

    // Verify driver can only operate their assigned vehicle
    const driver = await User.findById(driverId).select("vehicleId").lean();
    if (driver?.vehicleId && trip.vehicleId?.toString() !== driver.vehicleId.toString()) {
      return NextResponse.json({ error: "You can only operate your assigned bus" }, { status: 403 });
    }

    // Find the booking
    const query: Record<string, unknown> = { tripId, status: "confirmed" };
    if (bookingRef) {
      query.bookingRef = bookingRef;
    } else if (seat) {
      query.seats = seat;
    }

    const booking = await Booking.findOne(query);

    if (!booking) {
      return NextResponse.json(
        {
          error: bookingRef
            ? `No booking found with ref ${bookingRef}`
            : `No booking found for seat ${seat}`,
        },
        { status: 404 }
      );
    }

    // Check if already boarded
    if (booking.boarded) {
      return NextResponse.json(
        {
          success: true,
          message: `Passenger at seat ${seat || booking.seats[0]} is already boarded`,
          alreadyBoarded: true,
          seat: seat || booking.seats[0],
        }
      );
    }

    // Mark as boarded
    booking.boarded = true;
    booking.boardedAt = new Date();
    await booking.save();

    return NextResponse.json({
      success: true,
      message: `Seat ${seat || booking.seats[0]} boarded successfully`,
      seat: seat || booking.seats[0],
      passengerName: booking.passengers?.[0]?.name,
    });
  } catch (error: unknown) {
    console.error("Boarding error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/driver/boarding
 *
 * Un-mark a passenger (undo boarding mistake).
 * Body: { tripId, seat }
 */
export async function DELETE(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const driverId = authUser?.id;
    const { tripId, seat } = await request.json();

    if (!tripId || !seat) {
      return NextResponse.json({ error: "tripId and seat are required" }, { status: 400 });
    }

    await connectDB();

    const trip = await Trip.findById(tripId).lean() as {
      driverId?: { toString(): string };
      secondaryDriverId?: { toString(): string };
      vehicleId?: { toString(): string };
    } | null;
    if (!trip) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 });
    }

    const isPrimary = trip.driverId?.toString() === driverId;
    const isSecondary = trip.secondaryDriverId?.toString() === driverId;

    if (!isPrimary && !isSecondary) {
      return NextResponse.json({ error: "This trip is not assigned to you" }, { status: 403 });
    }

    // Verify driver can only operate their assigned vehicle
    const driver = await User.findById(driverId).select("vehicleId").lean();
    if (driver?.vehicleId && trip.vehicleId?.toString() !== driver.vehicleId.toString()) {
      return NextResponse.json({ error: "You can only operate your assigned bus" }, { status: 403 });
    }

    const booking = await Booking.findOne({ tripId, seats: seat, status: "confirmed" });

    if (!booking) {
      return NextResponse.json({ error: `No booking found for seat ${seat}` }, { status: 404 });
    }

    booking.boarded = false;
    booking.boardedAt = undefined;
    await booking.save();

    return NextResponse.json({
      success: true,
      message: `Seat ${seat} boarding undone`,
    });
  } catch (error: unknown) {
    console.error("Undo boarding error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
