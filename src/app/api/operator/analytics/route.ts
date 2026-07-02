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
 * GET /api/operator/analytics?days=30
 *
 * Returns aggregated analytics for the operator:
 * - revenueByRoute: revenue and booking count per route
 * - occupancyByTrip: occupancy stats per trip
 * - popularRoutes: top routes by booking count
 * - revenueOverTime: daily revenue
 * - summary: total revenue, bookings, passengers, avg occupancy
 */
export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const operatorId = authUser?.id;
    const days = parseInt(request.nextUrl.searchParams.get("days") || "30", 10);

    await connectDB();

    const since = new Date();
    since.setDate(since.getDate() - days);
    const sinceDate = since.toISOString().slice(0, 10);

    // Get all trip IDs for this operator
    const tripDocs = await Trip.find({
      operatorId,
      date: { $gte: sinceDate },
    })
      .populate("routeId", "from to distanceKm")
      .select("_id routeId date totalSeats status")
      .lean();

    const tripIds = tripDocs.map((t) => t._id);

    // Get all confirmed bookings for these trips
    const bookings = await Booking.find({
      tripId: { $in: tripIds },
      status: "confirmed",
    })
      .select("tripId seats totalAmount passengers createdAt")
      .lean();

    // Build trip lookup
    const tripMap: Record<string, { routeId: { from: string; to: string; distanceKm?: number }; date: string; totalSeats: number; status: string }> = {};
    tripDocs.forEach((t) => {
      tripMap[t._id.toString()] = t as unknown as { routeId: { from: string; to: string; distanceKm?: number }; date: string; totalSeats: number; status: string };
    });

    // Revenue by route
    const routeRevenue: Record<string, { from: string; to: string; revenue: number; bookings: number; passengers: number }> = {};
    bookings.forEach((b) => {
      const trip = tripMap[b.tripId?.toString()];
      if (!trip) return;
      const route = trip.routeId;
      const key = `${route.from} → ${route.to}`;
      if (!routeRevenue[key]) {
        routeRevenue[key] = { from: route.from, to: route.to, revenue: 0, bookings: 0, passengers: 0 };
      }
      routeRevenue[key].revenue += b.totalAmount || 0;
      routeRevenue[key].bookings += 1;
      routeRevenue[key].passengers += b.seats?.length || 0;
    });

    const revenueByRoute = Object.entries(routeRevenue)
      .map(([route, data]) => ({ route, ...data }))
      .sort((a, b) => b.revenue - a.revenue);

    // Occupancy by trip
    const tripBookings: Record<string, number> = {};
    const tripPassengers: Record<string, number> = {};
    bookings.forEach((b) => {
      const tid = b.tripId?.toString();
      tripBookings[tid] = (tripBookings[tid] || 0) + 1;
      tripPassengers[tid] = (tripPassengers[tid] || 0) + (b.seats?.length || 0);
    });

    const occupancyByTrip = tripDocs.map((t) => {
      const tid = t._id.toString();
      const booked = tripPassengers[tid] || 0;
      const total = t.totalSeats || 0;
      return {
        tripId: tid,
        route: `${t.routeId?.from} → ${t.routeId?.to}`,
        date: t.date,
        booked,
        total,
        occupancy: total > 0 ? Math.round((booked / total) * 100) : 0,
      };
    }).sort((a, b) => b.occupancy - a.occupancy);

    // Popular routes (by booking count)
    const popularRoutes = revenueByRoute
      .map((r) => ({ route: r.route, from: r.from, to: r.to, bookings: r.bookings, passengers: r.passengers }))
      .sort((a, b) => b.bookings - a.bookings)
      .slice(0, 10);

    // Revenue over time
    const dailyRevenue: Record<string, number> = {};
    const dailyBookings: Record<string, number> = {};
    bookings.forEach((b) => {
      const trip = tripMap[b.tripId?.toString()];
      if (!trip) return;
      const date = trip.date;
      dailyRevenue[date] = (dailyRevenue[date] || 0) + (b.totalAmount || 0);
      dailyBookings[date] = (dailyBookings[date] || 0) + 1;
    });

    const revenueOverTime = Object.entries(dailyRevenue)
      .map(([date, revenue]) => ({
        date,
        revenue,
        bookings: dailyBookings[date] || 0,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Summary
    const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
    const totalBookings = bookings.length;
    const totalPassengers = bookings.reduce((sum, b) => sum + (b.seats?.length || 0), 0);
    const totalSeatsCapacity = tripDocs.reduce((sum, t) => sum + (t.totalSeats || 0), 0);
    const avgOccupancy = totalSeatsCapacity > 0 ? Math.round((totalPassengers / totalSeatsCapacity) * 100) : 0;

    return NextResponse.json({
      success: true,
      analytics: {
        summary: {
          totalRevenue,
          totalBookings,
          totalPassengers,
          avgOccupancy,
          totalTrips: tripDocs.length,
          days,
        },
        revenueByRoute,
        occupancyByTrip: occupancyByTrip.slice(0, 20),
        popularRoutes,
        revenueOverTime,
      },
    });
  } catch (error: unknown) {
    console.error("Analytics error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
