import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";
import { verifyEsewaTransaction } from "@/lib/payments/esewa";

export const dynamic = "force-dynamic";

/**
 * POST /api/payment/esewa/verify
 *
 * Verify an eSewa payment after callback.
 * Body: { bookingId, refId }
 */
export async function POST(request: NextRequest) {
  try {
    const { bookingId, refId } = await request.json();

    if (!bookingId || !refId) {
      return NextResponse.json(
        { error: "bookingId and refId are required" },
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

    // Verify with eSewa gateway
    const result = await verifyEsewaTransaction(refId, booking.totalAmount);

    if (result.verified) {
      // Update booking payment status
      booking.paymentStatus = "paid";
      booking.status = "confirmed";
      await booking.save();

      return NextResponse.json({
        success: true,
        message: "Payment verified successfully",
        refId: result.refId,
      });
    }

    return NextResponse.json({
      success: false,
      error: result.message || "Payment verification failed",
      status: result.status,
    });
  } catch (error: unknown) {
    console.error("eSewa verify error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
