"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import {
  Bus,
  MapPin,
  Clock,
  Gauge,
  Loader2,
  Radio,
  ArrowLeft,
  AlertTriangle,
  Route,
} from "lucide-react";
import Link from "next/link";

const TrackingMap = dynamic(() => import("@/components/TrackingMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gray-900 rounded-2xl flex items-center justify-center">
      <Loader2 className="animate-spin text-blue-400" size={32} />
    </div>
  ),
});

interface Trip {
  _id: string;
  routeId: {
    from: string;
    to: string;
    distanceKm: number;
    estimatedMinutes: number;
    stops?: { city: string }[];
  };
  vehicleId: {
    name: string;
    plateNo: string;
    type: string;
  };
  date: string;
  departureTime: string;
  status: string;
}

interface Location {
  lat: number;
  lng: number;
  speed: number;
  heading: number;
  timestamp: string;
}

export default function SingleTripTrackPage() {
  const { tripId } = useParams() as { tripId: string };
  const router = useRouter();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [location, setLocation] = useState<Location | null>(null);
  const [trail, setTrail] = useState<{ lat: number; lng: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  // Poll for location updates
  const pollLocation = useCallback(async () => {
    try {
      const res = await fetch(`/api/tracking/${tripId}`);
      const data = await res.json();

      if (!res.ok || data.error) {
        setError(data.error || "Failed to load tracking data. Access denied or trip not found.");
        setLoading(false);
        if (pollRef.current) clearInterval(pollRef.current);
        return;
      }

      if (data.success) {
        if (!trip) {
          setTrip(data.trip);
          setLoading(false);
        }

        if (data.location) {
          setLocation({
            lat: data.location.lat,
            lng: data.location.lng,
            speed: data.location.speed || 0,
            heading: data.location.heading || 0,
            timestamp: data.location.timestamp,
          });

          if (data.history?.length) {
            setTrail(data.history.map((h: any) => ({ lat: h.lat, lng: h.lng })));
          }

          const updated = new Date(data.location.timestamp);
          const diff = Math.floor((Date.now() - updated.getTime()) / 1000);
          if (diff < 60) {
            setLastUpdate(`${diff}s ago`);
          } else if (diff < 3600) {
            setLastUpdate(`${Math.floor(diff / 60)}m ago`);
          } else {
            setLastUpdate(`${Math.floor(diff / 3600)}h ago`);
          }
        }

        // Check if trip has been completed
        if (data.trip?.status === "completed") {
          setError("This trip has been completed.");
          if (pollRef.current) clearInterval(pollRef.current);
        }
      }
    } catch {
      setError("Network error while trying to fetch location.");
      setLoading(false);
    }
  }, [tripId, trip]);

  // Start polling
  useEffect(() => {
    pollLocation();

    // Poll every 5 seconds
    pollRef.current = setInterval(() => {
      pollLocation();
    }, 5000);

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [pollLocation]);


  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-brand-light mx-auto mb-3" size={36} />
          <p className="text-sm text-gray-500 font-medium">Connecting to bus location...</p>
        </div>
      </div>
    );
  }

  if (error && !trip) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 animate-fade-up">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
          <AlertTriangle size={48} className="text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-red-800 mb-2">Access Denied</h2>
          <p className="text-red-600 mb-6">{error}</p>
          <button
            onClick={() => router.back()}
            className="px-6 py-2 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 animate-fade-up">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <button
              onClick={() => router.back()}
              className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
            >
              <ArrowLeft size={16} />
            </button>
            <h1 className="text-2xl font-extrabold text-gray-900">
              Live Bus Tracking
            </h1>
          </div>
          <p className="text-sm font-medium text-gray-500">
            Tracking {trip?.routeId?.from} → {trip?.routeId?.to}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {!error && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 rounded-full border border-emerald-200">
              <Radio size={14} className="text-emerald-600 animate-pulse" />
              <span className="text-xs font-bold text-emerald-700">LIVE</span>
            </div>
          )}
          {lastUpdate && !error && (
            <span className="text-xs text-gray-400 font-medium">Updated {lastUpdate}</span>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
          <AlertTriangle size={18} className="text-amber-500 mt-0.5 flex-shrink-0" />
          <p className="text-sm font-bold text-amber-800">{error}</p>
        </div>
      )}

      {/* Live Tracking View */}
      {location ? (
        <div className="space-y-5">
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <Gauge size={14} className="text-blue-500" />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Speed</span>
              </div>
              <p className="text-2xl font-extrabold text-gray-900">
                {location.speed} <span className="text-sm font-medium text-gray-400">km/h</span>
              </p>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <Route size={14} className="text-emerald-500" />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Distance</span>
              </div>
              <p className="text-2xl font-extrabold text-gray-900">
                {trip?.routeId?.distanceKm}{" "}
                <span className="text-sm font-medium text-gray-400">km</span>
              </p>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <MapPin size={14} className="text-purple-500" />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Position</span>
              </div>
              <p className="text-sm font-bold text-gray-900 tabular-nums">
                {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <Clock size={14} className="text-amber-500" />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Est. Arrival</span>
              </div>
              <p className="text-2xl font-extrabold text-gray-900">
                {trip?.routeId?.estimatedMinutes}{" "}
                <span className="text-sm font-medium text-gray-400">min</span>
              </p>
            </div>
          </div>

          {/* Map */}
          <div className="h-[350px] md:h-[480px] rounded-2xl overflow-hidden border border-gray-200 shadow-lg">
            <TrackingMap
              lat={location.lat}
              lng={location.lng}
              heading={location.heading}
              trail={trail}
              isDriver={false}
              routeFrom={trip?.routeId?.from}
              routeTo={trip?.routeId?.to}
            />
          </div>

          {/* Trip Details */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand to-brand-light text-white flex items-center justify-center shadow-md shadow-brand/20">
                  <Bus size={22} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">
                    {trip?.vehicleId?.name}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {trip?.vehicleId?.plateNo} ·{" "}
                    {trip?.vehicleId?.type?.toUpperCase()}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-900 text-sm">
                  {trip?.routeId?.from} → {trip?.routeId?.to}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Departed at {trip?.departureTime}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
          {!error && <Loader2 className="animate-spin text-brand-light mx-auto mb-4" size={36} />}
          <h3 className="font-bold text-gray-700 mb-2">Waiting for Bus Location</h3>
          <p className="text-sm text-gray-400 max-w-xs mx-auto">
            The bus driver hasn&apos;t shared their location yet. We&apos;ll show it here as soon as it&apos;s available.
          </p>
        </div>
      )}
    </div>
  );
}
