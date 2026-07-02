"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  Navigation,
  StopCircle,
  MapPin,
  Gauge,
  Clock,
  Bus,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Radio,
} from "lucide-react";

const TrackingMap = dynamic(() => import("@/components/TrackingMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gray-900 rounded-2xl flex items-center justify-center">
      <Loader2 className="animate-spin text-emerald-400" size={32} />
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
  };
  vehicleId: {
    name: string;
    plateNo: string;
    type: string;
  };
  date: string;
  departureTime: string;
  status: string;
  totalSeats: number;
  bookedSeats: string[];
}

const CITY_COORDINATES: Record<string, { lat: number; lng: number }> = {
  Kathmandu: { lat: 27.7172, lng: 85.3240 },
  Pokhara: { lat: 28.2096, lng: 83.9856 },
  Chitwan: { lat: 27.6253, lng: 84.4280 },
  Lumbini: { lat: 27.4815, lng: 83.2762 },
  Biratnagar: { lat: 26.4525, lng: 87.2718 },
  Janakpur: { lat: 26.7270, lng: 85.9234 },
  Muglin: { lat: 27.8184, lng: 84.5422 },
};

function calculateHeading(start: { lat: number; lng: number }, end: { lat: number; lng: number }) {
  const dy = end.lat - start.lat;
  const dx = end.lng - start.lng;
  let angle = Math.atan2(dx, dy) * (180 / Math.PI);
  if (angle < 0) angle += 360;
  return angle;
}

export default function DriverTrackingPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [currentPos, setCurrentPos] = useState<{ lat: number; lng: number } | null>(null);
  const [speed, setSpeed] = useState(0);
  const [heading, setHeading] = useState(0);
  const [trail, setTrail] = useState<{ lat: number; lng: number }[]>([]);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [startingTrip, setStartingTrip] = useState(false);
  const [isSimulated, setIsSimulated] = useState(false);

  const watchIdRef = useRef<number | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const durationRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  // Fetch available trips
  useEffect(() => {
    async function fetchTrips() {
      try {
        const res = await fetch("/api/tracking/trips");
        const data = await res.json();
        if (data.success) {
          setTrips(data.trips);
          // Auto-select if a trip is already on_route
          const activeTrip = data.trips.find((t: Trip) => t.status === "on_route");
          if (activeTrip) {
            setSelectedTrip(activeTrip);
            // We'll auto-start tracking for this trip
          }
        }
      } catch {
        setError("Failed to load trips");
      } finally {
        setLoading(false);
      }
    }
    fetchTrips();
  }, []);

  // Send location update to server
  const sendLocationUpdate = useCallback(
    async (lat: number, lng: number, spd: number, hdg: number) => {
      if (!selectedTrip) return;
      try {
        await fetch("/api/tracking/update", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tripId: selectedTrip._id,
            lat,
            lng,
            speed: spd,
            heading: hdg,
          }),
        });
      } catch (err) {
        console.error("Failed to send location:", err);
      }
    },
    [selectedTrip]
  );

  // Start tracking
  const startTracking = useCallback(async (simulate = false) => {
    if (!selectedTrip) return;
    setStartingTrip(true);
    setError(null);
    setIsSimulated(simulate);

    if (simulate) {
      const fromCity = selectedTrip.routeId?.from || "Kathmandu";
      const toCity = selectedTrip.routeId?.to || "Pokhara";
      
      const startCoords = CITY_COORDINATES[fromCity] || CITY_COORDINATES["Kathmandu"];
      const endCoords = CITY_COORDINATES[toCity] || CITY_COORDINATES["Pokhara"];
      
      setCurrentPos(startCoords);
      setTrail([startCoords]);

      try {
        const res = await fetch("/api/tracking/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tripId: selectedTrip._id, lat: startCoords.lat, lng: startCoords.lng }),
        });

        const data = await res.json();
        if (!data.success) {
          setError(data.error || "Failed to start tracking");
          setStartingTrip(false);
          return;
        }

        setIsTracking(true);
        startTimeRef.current = Date.now();

        let step = 0;
        const totalSteps = 60;

        intervalRef.current = setInterval(() => {
          step += 1;
          if (step > totalSteps) step = 0; // Loop tracking simulation

          const t = step / totalSteps;
          const lat = startCoords.lat + (endCoords.lat - startCoords.lat) * t;
          const lng = startCoords.lng + (endCoords.lng - startCoords.lng) * t;
          const currentSpeed = 50 + Math.random() * 20; // 50-70 km/h
          const headingAngle = calculateHeading(startCoords, endCoords);

          const newPos = { lat, lng };
          setCurrentPos(newPos);
          setSpeed(Math.round(currentSpeed));
          setHeading(headingAngle);
          setTrail((prev) => [...prev.slice(-100), newPos]);

          sendLocationUpdate(lat, lng, currentSpeed, headingAngle);
        }, 5000);

        durationRef.current = setInterval(() => {
          setDuration(Math.floor((Date.now() - startTimeRef.current) / 1000));
        }, 1000);
      } catch (err) {
        setError("Failed to start simulated tracking.");
      } finally {
        setStartingTrip(false);
      }
      return;
    }

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      setStartingTrip(false);
      return;
    }

    try {
      // Get initial position first
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0,
        });
      });

      const { latitude: lat, longitude: lng } = position.coords;
      setCurrentPos({ lat, lng });
      setTrail([{ lat, lng }]);

      // Tell server to start the trip
      const res = await fetch("/api/tracking/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId: selectedTrip._id, lat, lng }),
      });

      const data = await res.json();
      if (!data.success) {
        setError(data.error || "Failed to start tracking");
        setStartingTrip(false);
        return;
      }

      setIsTracking(true);
      startTimeRef.current = Date.now();

      // Start watching position
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const newPos = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          };
          const spd = pos.coords.speed ? Math.round(pos.coords.speed * 3.6) : 0; // m/s → km/h
          const hdg = pos.coords.heading || 0;

          setCurrentPos(newPos);
          setSpeed(spd);
          setHeading(hdg);
          setTrail((prev) => [...prev.slice(-100), newPos]);
        },
        (err) => {
          console.error("Geolocation error:", err);
          setError("Location access lost. Please check GPS settings.");
        },
        {
          enableHighAccuracy: true,
          maximumAge: 3000,
          timeout: 10000,
        }
      );

      // Send updates to server every 5 seconds
      intervalRef.current = setInterval(() => {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            sendLocationUpdate(
              pos.coords.latitude,
              pos.coords.longitude,
              pos.coords.speed ? Math.round(pos.coords.speed * 3.6) : 0,
              pos.coords.heading || 0
            );
          },
          () => {},
          { enableHighAccuracy: true, maximumAge: 5000 }
        );
      }, 5000);

      // Duration counter
      durationRef.current = setInterval(() => {
        setDuration(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 1000);
    } catch (err: any) {
      if (err.code === 1) {
        setError("Location permission denied. Please allow location access.");
      } else if (err.code === 2) {
        setError("Location unavailable. Please check your GPS.");
      } else if (err.code === 3) {
        setError("Location request timed out. Try again.");
      } else {
        setError("Failed to start tracking.");
      }
    } finally {
      setStartingTrip(false);
    }
  }, [selectedTrip, sendLocationUpdate]);

  // Stop tracking
  const stopTracking = useCallback(async () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (durationRef.current) {
      clearInterval(durationRef.current);
      durationRef.current = null;
    }

    if (selectedTrip) {
      try {
        await fetch("/api/tracking/stop", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tripId: selectedTrip._id }),
        });
      } catch {
        console.error("Failed to stop tracking on server");
      }
    }

    setIsTracking(false);
    setIsSimulated(false);
    setCurrentPos(null);
    setTrail([]);
    setDuration(0);
    setSpeed(0);
    setHeading(0);
    setSelectedTrip(null);
  }, [selectedTrip]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (durationRef.current) clearInterval(durationRef.current);
    };
  }, []);

  // Auto-start if we have an active trip
  useEffect(() => {
    if (selectedTrip?.status === "on_route" && !isTracking) {
      startTracking();
    }
  }, [selectedTrip]); // eslint-disable-line react-hooks/exhaustive-deps

  const formatDuration = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) return `${h}h ${m}m ${s}s`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="animate-spin text-emerald-500 mx-auto mb-3" size={32} />
          <p className="text-sm text-gray-500 font-medium">Loading your trips...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <div className="mb-6 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Live Tracking</h1>
          <p className="text-sm font-medium text-gray-500">
            {isTracking
              ? "Sharing your live location with passengers"
              : "Select a trip and start sharing your location"}
          </p>
        </div>
        {isTracking && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 rounded-full border border-emerald-200">
            <Radio size={14} className="text-emerald-600 animate-pulse" />
            <span className="text-xs font-bold text-emerald-700">LIVE</span>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-6 p-5 bg-red-50 border border-red-200 rounded-2xl flex flex-col gap-4 shadow-sm shadow-red-500/5">
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="text-red-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-bold text-red-800">{error}</p>
              {error.includes("Location permission denied") && (
                <p className="text-xs text-gray-600 leading-relaxed mt-1.5">
                  If you already gave permission to the browser, please check if **macOS Location Services** is enabled for your browser under **System Settings &gt; Privacy &amp; Security &gt; Location Services**. Also, browsers require a secure connection (HTTPS or localhost) for location APIs to work.
                </p>
              )}
            </div>
          </div>
          
          {error.includes("Location permission") && selectedTrip && (
            <div className="flex items-center gap-3 pl-8">
              <button
                onClick={() => {
                  setError(null);
                  startTracking(true);
                }}
                className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-xl shadow-md shadow-emerald-600/10 hover:shadow-emerald-600/20 active:scale-[0.98] transition-all cursor-pointer"
              >
                Use Live Route Simulation Instead
              </button>
              <button
                onClick={() => setError(null)}
                className="text-xs font-semibold text-gray-500 hover:text-gray-700 hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      )}

      {/* Trip Selection (when not tracking) */}
      {!isTracking && !selectedTrip && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Bus size={18} className="text-emerald-600" /> Your Trips
            </h2>
            <p className="text-xs text-gray-500 mt-1">Select a trip to start sharing your location</p>
          </div>

          {trips.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                <Bus size={24} className="text-gray-400" />
              </div>
              <p className="text-gray-500 font-medium">No trips assigned</p>
              <p className="text-xs text-gray-400 mt-1">
                Contact your operator to get trips assigned to you.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {trips.map((trip) => (
                <button
                  key={trip._id}
                  onClick={() => setSelectedTrip(trip)}
                  className="w-full p-5 text-left hover:bg-gray-50/80 transition-colors group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-100 transition-colors">
                        <Bus size={20} />
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 text-sm">
                          {trip.routeId?.from} → {trip.routeId?.to}
                        </div>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-gray-500 font-medium">
                            {trip.vehicleId?.plateNo}
                          </span>
                          <span className="text-xs text-gray-300">•</span>
                          <span className="text-xs text-gray-500">
                            {trip.departureTime} · {trip.date}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                          trip.status === "on_route"
                            ? "bg-emerald-100 text-emerald-700"
                            : trip.status === "boarding"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {trip.status.replace("_", " ")}
                      </span>
                      <span className="text-gray-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all text-lg">
                        →
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Selected Trip + Start */}
      {selectedTrip && !isTracking && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Bus size={22} />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">
                  {selectedTrip.routeId?.from} → {selectedTrip.routeId?.to}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  {selectedTrip.vehicleId?.name} · {selectedTrip.vehicleId?.plateNo}
                </p>
              </div>
            </div>
            <button
              onClick={() => setSelectedTrip(null)}
              className="text-xs text-gray-400 hover:text-gray-600 font-medium"
            >
              Change trip
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <p className="text-xs text-gray-500 font-medium">Distance</p>
              <p className="text-lg font-bold text-gray-900">{selectedTrip.routeId?.distanceKm} km</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <p className="text-xs text-gray-500 font-medium">Est. Time</p>
              <p className="text-lg font-bold text-gray-900">{selectedTrip.routeId?.estimatedMinutes} min</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <p className="text-xs text-gray-500 font-medium">Passengers</p>
              <p className="text-lg font-bold text-gray-900">
                {selectedTrip.bookedSeats?.length || 0}/{selectedTrip.totalSeats}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => startTracking(false)}
              disabled={startingTrip}
              className="flex-1 py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98] cursor-pointer"
            >
              {startingTrip && !isSimulated ? (
                <>
                  <Loader2 size={20} className="animate-spin" /> Getting GPS...
                </>
              ) : (
                <>
                  <Navigation size={20} /> Start Real GPS Journey
                </>
              )}
            </button>
            
            <button
              onClick={() => startTracking(true)}
              disabled={startingTrip}
              className="flex-1 py-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98] cursor-pointer"
            >
              {startingTrip && isSimulated ? (
                <>
                  <Loader2 size={20} className="animate-spin" /> Starting simulation...
                </>
              ) : (
                <>
                  <Radio size={20} /> Simulate Route (No GPS)
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Active Tracking View */}
      {isTracking && currentPos && (
        <div className="space-y-5">
          {/* Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <Gauge size={14} className="text-blue-500" />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Speed</span>
              </div>
              <p className="text-2xl font-extrabold text-gray-900">
                {speed} <span className="text-sm font-medium text-gray-400">km/h</span>
              </p>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <Clock size={14} className="text-amber-500" />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Duration</span>
              </div>
              <p className="text-2xl font-extrabold text-gray-900">{formatDuration(duration)}</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <MapPin size={14} className="text-emerald-500" />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Latitude</span>
              </div>
              <p className="text-lg font-bold text-gray-900 tabular-nums">{currentPos.lat.toFixed(5)}</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <MapPin size={14} className="text-purple-500" />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Longitude</span>
              </div>
              <p className="text-lg font-bold text-gray-900 tabular-nums">{currentPos.lng.toFixed(5)}</p>
            </div>
          </div>

          {/* Map */}
          <div className="h-[400px] md:h-[500px] rounded-2xl overflow-hidden border border-gray-200 shadow-lg">
            <TrackingMap
              lat={currentPos.lat}
              lng={currentPos.lng}
              heading={heading}
              trail={trail}
              isDriver={true}
              routeFrom={selectedTrip?.routeId?.from}
              routeTo={selectedTrip?.routeId?.to}
            />
          </div>

          {/* Trip Info + Stop Button */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-sm">
                    {selectedTrip?.routeId?.from} → {selectedTrip?.routeId?.to}
                  </p>
                  <p className="text-xs text-gray-500">{selectedTrip?.vehicleId?.plateNo}</p>
                </div>
              </div>
            </div>
            <button
              onClick={stopTracking}
              className="px-8 py-4 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-red-500/25 hover:shadow-red-500/40 flex items-center justify-center gap-3 active:scale-[0.98]"
            >
              <StopCircle size={20} /> End Journey
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
