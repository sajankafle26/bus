import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";
import { Trip } from "@/models/Trip";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";
import { initKhaltiPayment } from "@/lib/payments/khalti";
import { buildEsewaPaymentForm } from "@/lib/payments/esewa";

export const dynamic = "force-dynamic";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

/**
 * POST /api/payment/init
 *
 * Initialize a payment for a booking.
 * Returns payment gateway details (URL to redirect or form fields).
 *
 * Body: { bookingId, method: "esewa" | "khalti" }
 */
export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { bookingId, method } = await request.json();

    if (!bookingId || !method) {
      return NextResponse.json(
        { error: "bookingId and method are required" },
        { status: 400 }
      );
    }

    if (!["esewa", "khalti"].includes(method)) {
      return NextResponse.json(
        { error: "Invalid payment method. Use 'esewa' or 'khalti'." },
        { status: 400 }
      );
    }

    await connectDB();

    const booking = await Booking.findById(bookingId).populate(
      "tripId",
      "routeId departureTime date"
    );

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // Verify booking belongs to current user
    if (booking.userId?.toString() !== authUser?.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Verify booking is pending payment
    if (booking.paymentStatus === "paid") {
      return NextResponse.json({ error: "Booking already paid" }, { status: 400 });
    }

    if (booking.status === "cancelled") {
      return NextResponse.json({ error: "Booking is cancelled" }, { status: 400 });
    }

    const amount = booking.totalAmount;
    const productId = booking.bookingRef;

    if (method === "esewa") {
      const tax = Math.round(amount * 0.13 * 100) / 100; // 13% VAT
      const totalWithTax = Math.round((amount + tax) * 100) / 100;

      const formFields = buildEsewaPaymentForm({
        amount,
        tax,
        serviceCharge: 0,
        productDeliveryCharge: 0,
        totalAmount: totalWithTax,
        productId,
        productName: `SabariNepal - ${booking.seats.join(", ")}`,
        successUrl: `${APP_URL}/payment/esewa/callback?bookingId=${booking._id}`,
        failureUrl: `${APP_URL}/payment/esewa/callback?bookingId=${booking._id}&failed=true`,
        refundUrl: `${APP_URL}/api/payment/esewa/refund`,
      });

      return NextResponse.json({
        success: true,
        method: "esewa",
        gatewayUrl: `${process.env.ESEWA_GATEWAY_URL}/epay/main`,
        formFields,
      });
    }

    if (method === "khalti") {
      const result = await initKhaltiPayment({
        amount: amount * 100, // Khalti expects paisa
        productId,
        productName: `SabariNepal - ${booking.seats.join(", ")}`,
        productUrl: `${APP_URL}/checkout/${booking.tripId}`,
        customerName: authUser?.name || "Customer",
        customerEmail: authUser?.email || "",
        customerPhone: (booking.passengers as Array<{ phone?: string }>)[0]?.phone || "",
      });

      if (!result.success || !result.paymentUrl) {
        return NextResponse.json(
          { error: result.message },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        method: "khalti",
        gatewayUrl: result.paymentUrl,
        token: result.token,
      });
    }

    return NextResponse.json({ error: "Unsupported method" }, { status: 400 });
  } catch (error: unknown) {
    console.error("Payment init error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
