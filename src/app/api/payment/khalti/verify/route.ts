import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";
import { verifyKhaltiTransaction } from "@/lib/payments/khalti";

export const dynamic = "force-dynamic";

/**
 * POST /api/payment/khalti/verify
 *
 * Verify a Khalti payment after callback.
 * Body: { token, bookingId }
 */
export async function POST(request: NextRequest) {
  try {
    const { token, bookingId } = await request.json();

    if (!token || !bookingId) {
      return NextResponse.json(
        { error: "token and bookingId are required" },
        { status: 400 }
      );
    }

    await connectDB();

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (booking.paymentStatus === "paid") {
      return NextResponse.json({
        success: true,
        message: "Payment already verified",
      });
    }

    // Verify with Khalti gateway
    const result = await verifyKhaltiTransaction(token);

    if (result.verified) {
      // Update booking payment status
      booking.paymentStatus = "paid";
      booking.status = "confirmed";
      await booking.save();

      return NextResponse.json({
        success: true,
        message: "Payment verified successfully",
        idx: result.idx,
      });
    }

    return NextResponse.json({
      success: false,
      error: result.message || "Payment verification failed",
      status: result.status,
    });
  } catch (error: unknown) {
    console.error("Khalti verify error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
