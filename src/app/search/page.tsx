import Link from "next/link";
import { Suspense } from "react";
import { Filter, Search, Clock, Users, Star, ArrowRight, MapPin } from "lucide-react";
import SearchBarForm from "@/components/SearchBarForm";
import SearchFilters from "@/components/SearchFilters";
import { buildStopList } from "@/lib/seatAvailability";
import { connectDB } from "@/lib/db";
import { Trip } from "@/models/Trip";
import { Route } from "@/models/Route";
import "@/models/Vehicle";
import "@/models/User";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Search Buses",
};

export default async function SearchPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;
  const from = (searchParams.from as string) || "Kathmandu";
  const to = (searchParams.to as string) || "Pokhara";
  const date = (searchParams.date as string) || new Date().toISOString().slice(0, 10);

  const vehicleTypes = (searchParams.vehicleTypes as string)?.split(",").filter(Boolean) || [];
  const amenities = (searchParams.amenities as string)?.split(",").filter(Boolean) || [];

  await connectDB();

  // ── Segment-aware route matching ───────────────────────────────────────
  const allRoutes = await Route.find({ isActive: true }).lean() as any[];

  const matchingRouteIds: string[] = [];
  const routeSegmentMap: Record<string, { stopList: string[]; boardingPoint: string; droppingPoint: string }> = {};

  const cityAliases: Record<string, string> = {
    ktm: "Kathmandu",
    jak: "Janakpur",
    pkr: "Pokhara",
    brt: "Biratnagar",
    npz: "Nepalgunj",
    chi: "Chitwan"
  };

  const normalizeCity = (city: string) => {
    const lower = city.toLowerCase().trim();
    return cityAliases[lower] || lower;
  };

  const normalizedFrom = normalizeCity(from);
  const normalizedTo = normalizeCity(to);

  for (const route of allRoutes) {
    const stopList = buildStopList(route);
    const boardingIdx = stopList.findIndex(
      (s) => normalizeCity(s) === normalizedFrom
    );
    const droppingIdx = stopList.findIndex(
      (s) => normalizeCity(s) === normalizedTo
    );

    if (boardingIdx !== -1 && droppingIdx !== -1 && boardingIdx < droppingIdx) {
      matchingRouteIds.push(route._id.toString());
      routeSegmentMap[route._id.toString()] = {
        stopList,
        boardingPoint: stopList[boardingIdx],
        droppingPoint: stopList[droppingIdx],
      };
    }
  }

  let trips: any[] = [];

  if (matchingRouteIds.length > 0) {
    const tripQuery: any = {
      date,
      routeId: { $in: matchingRouteIds },
    };

    if (amenities.length > 0) {
      tripQuery.amenities = { $all: amenities.map((a) => new RegExp(a, "i")) };
    }

    const vehicleMatch: any = {};
    if (vehicleTypes.length > 0) {
      vehicleMatch.type = { $in: vehicleTypes.map((t) => new RegExp(`^${t}$`, "i")) };
    }

    const tripsQuery = await Trip.find(tripQuery)
      .populate("routeId")
      .populate({
        path: "vehicleId",
        match: Object.keys(vehicleMatch).length > 0 ? vehicleMatch : undefined,
      })
      .populate("operatorId", "name avatar")
      .sort({ departureTime: 1 })
      .lean() as any[];

    trips = tripsQuery
      .filter((t) => t.vehicleId !== null)
      .map((t) => {
        const routeId = t.routeId?._id?.toString();
        const segment = routeId ? routeSegmentMap[routeId] : null;
        return {
          ...t,
          boardingPoint: segment?.boardingPoint || t.routeId?.from,
          droppingPoint: segment?.droppingPoint || t.routeId?.to,
          stopList: segment?.stopList || [],
        };
      });
  }

  // Helper: compute proportional price for segment
  function computeSegmentPrice(trip: any) {
    const { stopList, boardingPoint, droppingPoint, pricePerSeat } = trip;
    if (!stopList?.length) return pricePerSeat;
    const reqStart = stopList.indexOf(boardingPoint);
    const reqEnd = stopList.indexOf(droppingPoint);
    const totalStops = stopList.length - 1;
    if (reqStart === -1 || reqEnd === -1 || totalStops === 0) return pricePerSeat;
    const ratio = (reqEnd - reqStart) / totalStops;
    return Math.round((pricePerSeat * ratio) / 50) * 50;
  }

  return (
    <div className="bg-gray-50/80 min-h-screen">
      {/* ═══════════════ TOP SEARCH BAR ═══════════════ */}
      <div className="bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand to-brand-light flex items-center justify-center">
              <Search size={16} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-gray-900">Find Your Journey</h1>
              <p className="text-xs text-gray-400 font-medium">
                Search across 500+ verified operators · Segment-based booking
              </p>
            </div>
          </div>

          <div className="bg-gray-50/80 rounded-xl border border-gray-100 p-4">
            <SearchBarForm />
          </div>
        </div>
      </div>

      {/* ═══════════════ MAIN CONTENT ═══════════════ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 pb-20">
        <div className="flex flex-col lg:flex-row gap-6">

          {/* ─── Sidebar Filters ─── */}
          <div className="w-full lg:w-[280px] shrink-0">
            <Suspense fallback={
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 animate-pulse">
                <div className="h-4 bg-gray-100 rounded w-24 mb-6" />
                {[1,2,3,4].map(i => <div key={i} className="h-5 bg-gray-100 rounded mb-3" />)}
              </div>
            }>
              <SearchFilters />
            </Suspense>
          </div>

          {/* ─── Search Results ─── */}
          <div className="flex-1 min-w-0">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h2 className="font-bold text-gray-900 text-lg">{trips.length} buses found</h2>
                {trips.length > 0 && (
                  <span className="text-xs font-semibold text-brand bg-brand/5 px-2.5 py-1 rounded-full border border-brand/10">
                    {from} → {to}
                  </span>
                )}
              </div>
            </div>

            {/* Bus Cards */}
            <div className="flex flex-col gap-4">
              {trips.length === 0 ? (
                <div className="text-center p-12 bg-white rounded-2xl border border-gray-100">
                  <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                    <Search size={24} className="text-gray-400" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">No buses found</h3>
                  <p className="text-gray-500 text-sm">
                    No buses found for <strong>{from} → {to}</strong> on {date}.<br />
                    Try a different date or check nearby stops.
                  </p>
                </div>
              ) : (
                trips.map((trip: any) => {
                  const operatorName = trip.operatorId?.name || "Unknown Operator";
                  const isPartialSegment =
                    trip.boardingPoint !== trip.routeId?.from ||
                    trip.droppingPoint !== trip.routeId?.to;
                  const segmentPrice = computeSegmentPrice(trip);

                  return (
                    <div key={trip._id} className="bus-card bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                      
                      {/* Segment badge when passenger boards mid-route */}
                      {isPartialSegment && (
                        <div className="px-5 pt-3 pb-0">
                          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-full uppercase tracking-wider">
                            <MapPin size={10} /> Via {trip.routeId?.from} → {trip.routeId?.to} route · Your segment: {trip.boardingPoint} → {trip.droppingPoint}
                          </div>
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row p-5 gap-5">

                        {/* Bus Operator Info */}
                        <div className="sm:w-[30%] flex flex-col gap-3 border-b sm:border-b-0 sm:border-r border-gray-100 pb-4 sm:pb-0 sm:pr-5">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                              <span className="font-bold text-gray-500 text-xl">{operatorName.charAt(0)}</span>
                            </div>
                            <div>
                              <h3 className="font-bold text-gray-900 leading-tight text-[15px]">{operatorName}</h3>
                              <span className="text-[11px] font-semibold text-brand/70 bg-brand/5 px-2 py-0.5 rounded-md inline-block mt-0.5">
                                {trip.vehicleId?.type || "Bus"}
                              </span>
                            </div>
                          </div>

                          {/* Stops */}
                          {trip.stopList?.length > 2 && (
                            <div className="text-[10px] text-gray-400 font-medium">
                              Stops: {trip.stopList.slice(1, -1).join(" · ")}
                            </div>
                          )}

                          {/* Amenities */}
                          <div className="flex flex-wrap gap-1.5">
                            {trip.amenities?.map((amenity: string, i: number) => (
                              <span key={i} className="text-[9px] font-bold uppercase tracking-widest bg-gray-50 text-gray-500 px-2 py-1 rounded-md border border-gray-100">
                                {amenity}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Timing & Duration */}
                        <div className="sm:w-[35%] flex items-center justify-between border-b sm:border-b-0 sm:border-r border-gray-100 pb-4 sm:pb-0 sm:pr-5">
                          <div className="text-center">
                            <div className="font-extrabold text-xl text-gray-900">{trip.departureTime}</div>
                            <div className="text-[11px] text-gray-400 font-semibold mt-0.5">{trip.boardingPoint}</div>
                          </div>
                          <div className="flex flex-col items-center px-3">
                            <span className="text-[10px] text-gray-400 font-semibold mb-2">{trip.routeId?.estimatedMinutes} min</span>
                            <div className="flex items-center w-full">
                              <div className="w-2.5 h-2.5 rounded-full border-[2.5px] border-brand bg-white" />
                              <div className="flex-1 border-t-2 border-dashed border-brand/30 w-16 sm:w-20 mx-1" />
                              <div className="w-2.5 h-2.5 rounded-full border-[2.5px] border-emerald-500 bg-white" />
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="font-extrabold text-xl text-gray-900">{trip.arrivalTime}</div>
                            <div className="text-[11px] text-gray-400 font-semibold mt-0.5">{trip.droppingPoint}</div>
                          </div>
                        </div>

                        {/* Price & Action */}
                        <div className="sm:w-[35%] flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-4">
                          <div className="text-left sm:text-right">
                            <div className="text-2xl font-extrabold text-brand">Rs. {segmentPrice}</div>
                            {isPartialSegment && (
                              <div className="text-[10px] text-gray-400 font-semibold">
                                Full route: Rs. {trip.pricePerSeat}
                              </div>
                            )}
                            <div className={`text-xs font-bold mt-0.5 text-emerald-600`}>
                              <Users size={11} className="inline mr-1" />
                              Available seats
                            </div>
                          </div>

                          <Link
                            href={`/checkout/${trip._id}?boarding=${encodeURIComponent(trip.boardingPoint)}&dropping=${encodeURIComponent(trip.droppingPoint)}`}
                            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-brand to-brand-light text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-brand/20 active:scale-[0.98] transition-all duration-200 text-sm whitespace-nowrap"
                          >
                            View Seats <ArrowRight size={14} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
