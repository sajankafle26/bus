import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Trip } from "@/models/Trip";
import { Route } from "@/models/Route";
import "@/models/Vehicle";
import "@/models/User";
import { buildStopList } from "@/lib/seatAvailability";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const date = searchParams.get("date");

    // New filters
    const vehicleTypes = searchParams.get("vehicleTypes")?.split(",").filter(Boolean);
    const minPrice = parseInt(searchParams.get("minPrice") || "0", 10);
    const maxPrice = parseInt(searchParams.get("maxPrice") || "99999", 10);
    const amenities = searchParams.get("amenities")?.split(",").filter(Boolean);

    if (!from || !to || !date) {
      return NextResponse.json(
        { error: "Missing from, to, or date parameters" },
        { status: 400 }
      );
    }

    await connectDB();

    // ── Segment-aware route matching ──────────────────────────────────────
    // Find all active routes where BOTH the boarding city (from) and dropping
    // city (to) appear anywhere in the route (origin, stops, or destination).
    // Then verify that boarding comes BEFORE dropping in the stop order.
    const allRoutes = await Route.find({ isActive: true }).lean() as any[];

    const matchingRouteIds: string[] = [];
    const routeSegmentMap: Record<string, { stopList: string[]; boardingPoint: string; droppingPoint: string }> = {};

    for (const route of allRoutes) {
      const stopList = buildStopList(route);
      const boardingIdx = stopList.findIndex(
        (s) => s.toLowerCase() === from.toLowerCase()
      );
      const droppingIdx = stopList.findIndex(
        (s) => s.toLowerCase() === to.toLowerCase()
      );

      // Both cities must appear in the route AND boarding must be before dropping
      if (boardingIdx !== -1 && droppingIdx !== -1 && boardingIdx < droppingIdx) {
        matchingRouteIds.push(route._id.toString());
        routeSegmentMap[route._id.toString()] = {
          stopList,
          boardingPoint: stopList[boardingIdx],
          droppingPoint: stopList[droppingIdx],
        };
      }
    }

    if (matchingRouteIds.length === 0) {
      return NextResponse.json({ success: true, trips: [] });
    }

    // Build trip query
    const tripQuery: any = {
      date,
      routeId: { $in: matchingRouteIds },
    };

    if (minPrice > 0 || maxPrice < 99999) {
      tripQuery.pricePerSeat = { $gte: minPrice, $lte: maxPrice };
    }

    if (amenities && amenities.length > 0) {
      tripQuery.amenities = { $all: amenities };
    }

    const vehicleMatch: any = {};
    if (vehicleTypes && vehicleTypes.length > 0) {
      vehicleMatch.type = { $in: vehicleTypes };
    }

    const trips = await Trip.find(tripQuery)
      .populate("routeId")
      .populate({
        path: "vehicleId",
        match: Object.keys(vehicleMatch).length > 0 ? vehicleMatch : undefined,
      })
      .populate("operatorId", "name avatar")
      .sort({ departureTime: 1 })
      .lean() as any[];

    // Filter out trips where vehicle didn't match, then attach segment info
    const validTrips = trips
      .filter((t) => t.vehicleId !== null)
      .map((t) => {
        const routeId = t.routeId?._id?.toString();
        const segment = routeId ? routeSegmentMap[routeId] : null;
        return {
          ...t,
          // The segment the passenger actually needs
          boardingPoint: segment?.boardingPoint || t.routeId?.from,
          droppingPoint: segment?.droppingPoint || t.routeId?.to,
          stopList: segment?.stopList || [],
        };
      });

    return NextResponse.json({ success: true, trips: validTrips });
  } catch (error: any) {
    console.error("Search trips error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
