import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";
import { Trip } from "@/models/Trip";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";
import "@/models/Route";
import "@/models/Vehicle";

export const dynamic = "force-dynamic";

/**
 * GET /api/bookings/operator
 *
 * Returns all bookings for the operator's trips.
 * Supports optional query params: status, date, search
 */
export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const operatorId = authUser?.id;
    const status = request.nextUrl.searchParams.get("status");
    const date = request.nextUrl.searchParams.get("date");
    const search = request.nextUrl.searchParams.get("search");

    await connectDB();

    // Get all trip IDs for this operator
    const tripQuery: Record<string, unknown> = { operatorId };
    if (date) {
      tripQuery.date = date;
    }
    const tripIds = await Trip.find(tripQuery).distinct("_id").lean();

    // Build booking query
    const bookingQuery: Record<string, unknown> = {
      tripId: { $in: tripIds },
    };

    if (status && status !== "All") {
      const statusMap: Record<string, string> = {
        Paid: "paid",
        Pending: "pending",
        Confirmed: "confirmed",
        Cancelled: "cancelled",
      };
      if (status === "Paid" || status === "Confirmed") {
        bookingQuery.paymentStatus = "paid";
      } else if (status === "Pending") {
        bookingQuery.paymentStatus = "pending";
      } else if (status === "Cancelled") {
        bookingQuery.status = "cancelled";
      }
    }

    const bookings = await Booking.find(bookingQuery)
      .populate({
        path: "tripId",
        select: "date departureTime routeId vehicleId",
        populate: [
          { path: "routeId", select: "from to" },
          { path: "vehicleId", select: "plateNo name" },
        ],
      })
      .sort({ createdAt: -1 })
      .lean();

    // Filter by search if provided
    let filteredBookings = bookings;
    if (search) {
      const term = search.toLowerCase();
      filteredBookings = bookings.filter((b) => {
        const bookingRef = b.bookingRef?.toLowerCase() || "";
        const passengerNames = (b.passengers as Array<{ name: string }>)
          ?.map((p) => p.name.toLowerCase())
          .join(" ") || "";
        const from = (b.tripId as { routeId?: { from?: string } })?.routeId?.from?.toLowerCase() || "";
        const to = (b.tripId as { routeId?: { to?: string } })?.routeId?.to?.toLowerCase() || "";
        return (
          bookingRef.includes(term) ||
          passengerNames.includes(term) ||
          from.includes(term) ||
          to.includes(term)
        );
      });
    }

    return NextResponse.json({ success: true, bookings: filteredBookings });
  } catch (error: unknown) {
    console.error("Get operator bookings error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
