import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";
import { Trip } from "@/models/Trip";
import "@/models/Route";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";
import {
  buildStopList,
  checkSeatsForSegment,
} from "@/lib/seatAvailability";
import { consumeLocks } from "@/lib/seatLock";
import { generateBookingQR } from "@/lib/qrcode";

export const dynamic = "force-dynamic";

/**
 * POST /api/counter/booking
 *
 * Counter agent creates a cash booking for a walk-in passenger.
 * Requires authenticated counter/operator/admin user.
 *
 * Body:
 *   tripId, passengers[], seats[], totalAmount, boardingPoint, droppingPoint,
 *   passengerName, passengerPhone
 */
export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = authUser?.id;
    const userRole = authUser?.role;

    // Only counter, operator, and admin can use this endpoint
    if (!["counter", "operator", "admin"].includes(userRole)) {
      return NextResponse.json(
        { error: "Only counter agents can use this endpoint" },
        { status: 403 }
      );
    }

    const {
      tripId,
      passengers,
      seats,
      totalAmount,
      boardingPoint,
      droppingPoint,
      passengerName,
    } = await request.json();

    if (!tripId || !seats || !totalAmount || !boardingPoint || !droppingPoint) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    await connectDB();

    // Fetch trip with route
    const trip = await Trip.findById(tripId).populate("routeId").lean() as {
      _id: string;
      routeId: { from: string; to: string; stops: Array<{ city: string }> };
    } | null;
    if (!trip) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 });
    }

    const route = trip.routeId as { from: string; to: string; stops: Array<{ city: string }> };
    if (!route) {
      return NextResponse.json({ error: "Route not found for this trip" }, { status: 404 });
    }

    const stopList = buildStopList(route);

    // Validate stops
    if (!stopList.includes(boardingPoint) || !stopList.includes(droppingPoint)) {
      return NextResponse.json(
        { error: `Invalid boarding or dropping point. Valid stops: ${stopList.join(", ")}` },
        { status: 400 }
      );
    }

    if (stopList.indexOf(boardingPoint) >= stopList.indexOf(droppingPoint)) {
      return NextResponse.json(
        { error: "boardingPoint must come before droppingPoint" },
        { status: 400 }
      );
    }

    // Segment-aware seat conflict check
    const conflictingSeats = await checkSeatsForSegment(
      tripId,
      seats,
      boardingPoint,
      droppingPoint,
      stopList
    );

    if (conflictingSeats.length > 0) {
      return NextResponse.json(
        {
          error: `Seats ${conflictingSeats.join(", ")} are already booked for this segment.`,
          conflictingSeats,
        },
        { status: 409 }
      );
    }

    // Build passengers array
    const passengerList = passengers || seats.map((seat: string) => ({
      name: passengerName || "Walk-in Passenger",
      age: 25,
      gender: "male" as const,
      seat,
    }));

    // Calculate commission (5% platform, 95% operator)
    const commissionRate = 0.05;
    const commissionAmount = totalAmount * commissionRate;
    const operatorAmount = totalAmount - commissionAmount;

    // Create booking (always cash, always confirmed at counter)
    const booking = await Booking.create({
      userId,
      tripId,
      passengers: passengerList,
      seats,
      boardingPoint,
      droppingPoint,
      totalAmount,
      paymentMethod: "cash",
      paymentStatus: "pending", // Cash collected at counter, not yet settled
      status: "confirmed",
      commissionAmount,
      operatorAmount,
    });

    // Generate QR code for the booking
    const qrCode = await generateBookingQR(booking.bookingRef);
    if (qrCode) {
      booking.qrCode = qrCode;
      await booking.save();
    }

    // Release any seat locks
    consumeLocks(tripId, seats, userId);

    return NextResponse.json({
      success: true,
      booking,
      message: `Booking ${booking.bookingRef} confirmed. Collect Rs. ${totalAmount} cash.`,
    });
  } catch (error: unknown) {
    console.error("Counter booking error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
