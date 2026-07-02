import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";
import { Trip } from "@/models/Trip";
import { Notification } from "@/models/Notification";
import "@/models/Route";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";
import {
  buildStopList,
  checkSeatsForSegment,
} from "@/lib/seatAvailability";
import { consumeLocks, getLockedByOthers } from "@/lib/seatLock";
import { generateBookingQR } from "@/lib/qrcode";
import { sendEmail, bookingConfirmationEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      tripId,
      passengers,
      seats,
      totalAmount,
      paymentMethod,
      boardingPoint,
      droppingPoint,
    } = await request.json();

    if (!tripId || !passengers || !seats || !totalAmount || !paymentMethod || !boardingPoint || !droppingPoint) {
      return NextResponse.json(
        { error: "Missing required fields. Please provide boardingPoint and droppingPoint." },
        { status: 400 }
      );
    }

    await connectDB();

    // Fetch trip with route (needed for stop list)
    const trip = await Trip.findById(tripId).populate("routeId").lean() as any;
    if (!trip) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 });
    }

    const route = trip.routeId as any;
    if (!route) {
      return NextResponse.json({ error: "Route not found for this trip" }, { status: 404 });
    }

    const stopList = buildStopList(route);

    // Validate boarding / dropping are valid stops on this route
    if (!stopList.includes(boardingPoint) || !stopList.includes(droppingPoint)) {
      return NextResponse.json(
        {
          error: `Invalid boarding or dropping point. Valid stops: ${stopList.join(", ")}`,
        },
        { status: 400 }
      );
    }

    if (stopList.indexOf(boardingPoint) >= stopList.indexOf(droppingPoint)) {
      return NextResponse.json(
        { error: "boardingPoint must come before droppingPoint on the route." },
        { status: 400 }
      );
    }

    // Segment-aware seat conflict check — instead of checking trip.bookedSeats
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
          error: `Seats ${conflictingSeats.join(", ")} are already booked for this segment (${boardingPoint} → ${droppingPoint}). Please choose different seats.`,
          conflictingSeats,
        },
        { status: 409 }
      );
    }

    // Check that seats are not locked by another user
    const userId = authUser?.id;
    const lockedByOthers = getLockedByOthers(tripId, seats, userId);
    if (lockedByOthers.length > 0) {
      return NextResponse.json(
        {
          error: `Seats ${lockedByOthers.join(", ")} are currently being booked by another user. Please wait a moment and try again.`,
          conflictSeats: lockedByOthers,
        },
        { status: 409 }
      );
    }

    // Calculate commission (5% to SabariNepal, 95% to operator)
    const commissionRate = 0.05;
    const commissionAmount = totalAmount * commissionRate;
    const operatorAmount = totalAmount - commissionAmount;

    // Create Booking
    const booking = await Booking.create({
      userId,
      tripId,
      passengers,
      seats,
      boardingPoint,
      droppingPoint,
      totalAmount,
      paymentMethod,
      paymentStatus: paymentMethod === "cash" ? "pending" : "paid",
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

    // Note: We no longer update trip.bookedSeats here.
    // Seat availability is now computed dynamically from Booking collection.

    // Release seat locks after successful booking
    consumeLocks(tripId, seats, userId);

    // Send confirmation email (async, non-blocking)
    const routeData = trip.routeId as { from: string; to: string };
    const passengerName = (passengers as Array<{ name: string }>)[0]?.name || "Passenger";
    const userEmail = authUser?.email;
    if (userEmail) {
      sendEmail({
        to: userEmail,
        subject: `Booking Confirmed - ${booking.bookingRef} | ${routeData.from} → ${routeData.to}`,
        html: bookingConfirmationEmail({
          bookingRef: booking.bookingRef,
          passengerName,
          from: routeData.from,
          to: routeData.to,
          date: trip.date,
          departureTime: trip.departureTime,
          seats,
          boardingPoint,
          droppingPoint,
          totalAmount,
          paymentMethod,
          qrCodeDataUrl: qrCode || undefined,
        }),
      }).catch(() => {});
    }

    // Create in-app notification
    Notification.create({
      userId,
      type: "booking_confirmed",
      title: "Booking Confirmed",
      message: `Your booking ${booking.bookingRef} for ${routeData.from} → ${routeData.to} on ${trip.date} is confirmed.`,
      link: "/passenger",
      metadata: { bookingRef: booking.bookingRef, tripId, seats },
    }).catch(() => {});

    return NextResponse.json({ success: true, booking });
  } catch (error: any) {
    console.error("Create booking error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
