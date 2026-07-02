"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Bus, Navigation, Radio, Gauge, Clock, Loader2, MapPin } from "lucide-react";
import Link from "next/link";

const TrackingMap = dynamic(() => import("@/components/TrackingMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gray-900 rounded-xl flex items-center justify-center">
      <Loader2 className="animate-spin text-blue-400" size={24} />
    </div>
  ),
});

interface ActiveBus {
  tripId: string;
  from: string;
  to: string;
  vehicleName: string;
  plateNo: string;
  departureTime: string;
  location: {
    lat: number;
    lng: number;
    speed: number;
    heading: number;
    timestamp: string;
  } | null;
  trail: { lat: number; lng: number }[];
}

export default function PassengerLiveBusWidget() {
  const [activeBuses, setActiveBuses] = useState<ActiveBus[]>([]);
  const [selected, setSelected] = useState<ActiveBus | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState("");
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  const fetchAndPoll = useCallback(async () => {
    try {
      // Fetch passenger bookings to get their trips
      const bookingsRes = await fetch("/api/bookings/passenger");
      const bookingsData = await bookingsRes.json();
      if (!bookingsData.success) return;

      const onRouteBookings = bookingsData.bookings.filter(
        (b: any) => b.tripId?.status === "on_route"
      );

      if (onRouteBookings.length === 0) {
        setActiveBuses([]);
        setLoading(false);
        return;
      }

      // Fetch location for each active trip
      const buses: ActiveBus[] = await Promise.all(
        onRouteBookings.map(async (booking: any) => {
          const trip = booking.tripId;
          try {
            const locRes = await fetch(`/api/tracking/${trip._id}`);
            const locData = await locRes.json();
            return {
              tripId: trip._id,
              from: trip.routeId?.from || "",
              to: trip.routeId?.to || "",
              vehicleName: trip.vehicleId?.name || "",
              plateNo: trip.vehicleId?.plateNo || "",
              departureTime: trip.departureTime || "",
              location: locData.success && locData.location ? locData.location : null,
              trail: locData.success && locData.history
                ? locData.history.map((h: any) => ({ lat: h.lat, lng: h.lng }))
                : [],
            };
          } catch {
            return {
              tripId: trip._id,
              from: trip.routeId?.from || "",
              to: trip.routeId?.to || "",
              vehicleName: trip.vehicleId?.name || "",
              plateNo: trip.vehicleId?.plateNo || "",
              departureTime: trip.departureTime || "",
              location: null,
              trail: [],
            };
          }
        })
      );

      setActiveBuses(buses);

      // Auto-select first bus
      setSelected((prev) => {
        if (!prev && buses.length > 0) return buses[0];
        if (prev) {
          const updated = buses.find((b) => b.tripId === prev.tripId);
          return updated || buses[0] || null;
        }
        return prev;
      });

      // Update last update time
      const now = new Date();
      setLastUpdate(now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    } catch (err) {
      console.error("Live bus widget error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAndPoll();
    pollRef.current = setInterval(fetchAndPoll, 6000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [fetchAndPoll]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex items-center gap-3">
        <Loader2 className="animate-spin text-brand" size={20} />
        <span className="text-sm font-medium text-gray-500">Checking for live buses...</span>
      </div>
    );
  }

  if (activeBuses.length === 0) return null;

  const bus = selected || activeBuses[0];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-10">
      {/* Header */}
      <div className="px-6 pt-5 pb-4 border-b border-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Bus size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-gray-900">Your Bus is Live!</h2>
              <span className="flex items-center gap-1 px-2 py-0.5 bg-emerald-50 rounded-full border border-emerald-200">
                <Radio size={10} className="text-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-emerald-600">LIVE</span>
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              {bus.from} → {bus.to} • {bus.vehicleName}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdate && (
            <span className="text-[10px] text-gray-400 font-medium hidden sm:block">
              Updated {lastUpdate}
            </span>
          )}
          <Link
            href={`/track/${bus.tripId}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand text-white font-bold text-xs rounded-lg hover:bg-brand-light transition-colors"
          >
            <Navigation size={12} /> Full Map
          </Link>
        </div>
      </div>

      {/* Bus Selector (if multiple) */}
      {activeBuses.length > 1 && (
        <div className="flex gap-2 px-6 pt-3 overflow-x-auto">
          {activeBuses.map((b) => (
            <button
              key={b.tripId}
              onClick={() => setSelected(b)}
              className={`shrink-0 text-xs font-bold px-3 py-1.5 rounded-lg border transition-colors ${
                selected?.tripId === b.tripId
                  ? "bg-brand text-white border-brand"
                  : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
              }`}
            >
              {b.from} → {b.to}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3">
        {/* Map */}
        <div className="md:col-span-2 relative" style={{ height: "320px" }}>
          {bus.location ? (
            <div style={{ width: "100%", height: "100%" }}>
              <TrackingMap
                key={bus.tripId}
                lat={bus.location.lat}
                lng={bus.location.lng}
                heading={bus.location.heading}
                trail={bus.trail}
                isDriver={false}
                routeFrom={bus.from}
                routeTo={bus.to}
              />
            </div>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gray-900 to-gray-800 flex flex-col items-center justify-center gap-3">
              <div className="w-12 h-12 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                <Loader2 className="animate-spin text-blue-400" size={24} />
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-white/80">Waiting for Driver</p>
                <p className="text-xs text-gray-500 mt-0.5">Location will appear when driver starts tracking</p>
              </div>
            </div>
          )}
        </div>

        {/* Stats Panel */}
        <div className="p-5 flex flex-col gap-4 border-l border-gray-50">
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">
                <Gauge size={16} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Speed</p>
                <p className="text-lg font-extrabold text-gray-900">
                  {bus.location?.speed ?? "—"} <span className="text-xs font-medium text-gray-400">km/h</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-500 flex items-center justify-center shrink-0">
                <MapPin size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Coordinates</p>
                <p className="text-xs font-bold text-gray-900 tabular-nums truncate">
                  {bus.location
                    ? `${bus.location.lat.toFixed(4)}, ${bus.location.lng.toFixed(4)}`
                    : "Waiting..."}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
                <Clock size={16} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Departed</p>
                <p className="text-sm font-bold text-gray-900">{bus.departureTime}</p>
              </div>
            </div>
          </div>

          <div className="mt-auto pt-3 border-t border-gray-100">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Vehicle</p>
            <p className="text-sm font-bold text-gray-800">{bus.vehicleName}</p>
            <p className="text-xs text-gray-500">{bus.plateNo}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
