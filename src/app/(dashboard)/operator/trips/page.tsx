"use client";

import { useEffect, useState, useCallback } from "react";
import { CalendarRange, Plus, ExternalLink, Loader2, Navigation } from "lucide-react";
import Link from "next/link";
import { useSocket } from "@/components/providers/SocketProvider";

export default function OperatorTripsPage() {
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { socket, isConnected } = useSocket();

  const fetchTrips = useCallback(async () => {
    try {
      const res = await fetch("/api/trips/operator");
      const data = await res.json();
      if (data.success) {
        setTrips(data.trips);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError("Failed to load trips");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  useEffect(() => {
    if (!socket || !isConnected) return;

    const handleDataChange = () => {
      console.log("Real-time data changed, refreshing trips...");
      fetchTrips();
    };

    socket.on("trip-change", handleDataChange);
    socket.on("booking-change", handleDataChange);

    return () => {
      socket.off("trip-change", handleDataChange);
      socket.off("booking-change", handleDataChange);
    };
  }, [socket, isConnected, fetchTrips]);

  return (
    <div className="animate-fade-up">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Manage Trips</h1>
          <p className="text-sm font-medium text-gray-500">Schedule new departures and view upcoming routes.</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand hover:bg-brand-light text-white font-bold rounded-xl transition-colors text-sm shadow-lg shadow-brand/20">
          <Plus size={16} /> Schedule Trip
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 font-medium">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2"><CalendarRange size={18} className="text-brand"/> Scheduled Trips</h2>
        </div>
        
        {loading ? (
          <div className="flex justify-center p-12">
            <Loader2 className="animate-spin text-brand" size={32} />
          </div>
        ) : trips.length === 0 ? (
          <div className="text-center p-12">
            <CalendarRange size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-bold text-gray-900 mb-2">No trips scheduled</h3>
            <p className="text-gray-500 mb-6">Schedule your first trip to start accepting bookings.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-bold border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Route</th>
                  <th className="px-6 py-4">Vehicle</th>
                  <th className="px-6 py-4">Departure</th>
                  <th className="px-6 py-4">Ticket Price</th>
                  <th className="px-6 py-4">Seats Booked</th>
                  <th className="px-6 py-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {trips.map((trip) => {
                  const bookedCount = trip.bookedSeats?.length || 0;
                  const totalSeats = trip.totalSeats || 35;
                  const fillPercentage = Math.round((bookedCount / totalSeats) * 100);

                  return (
                    <tr key={trip._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-900">{trip.routeId?.from} → {trip.routeId?.to}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{trip.routeId?.distanceKm} km</div>
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-600">{trip.vehicleId?.plateNo}</td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">{trip.departureTime}</div>
                        <div className="text-xs text-gray-500">{trip.date}</div>
                      </td>
                      <td className="px-6 py-4 font-bold text-emerald-600">Rs. {trip.pricePerSeat}</td>
                      <td className="px-6 py-4">
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                          <div className="bg-brand h-2 rounded-full" style={{ width: `${fillPercentage}%` }}></div>
                        </div>
                        <span className="text-[10px] font-bold text-gray-500 mt-1 block">{bookedCount} / {totalSeats}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex flex-col items-end gap-2">
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${
                            trip.status === "on_route" 
                              ? "bg-blue-100 text-blue-700" 
                              : trip.status === "completed" 
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-700"
                          }`}>
                            {trip.status.replace("_", " ")}
                          </span>
                          {trip.status === "on_route" && (
                            <Link href={`/track/${trip._id}`} className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 font-bold rounded text-xs transition-colors border border-emerald-200">
                              <Navigation size={12} /> Track Live
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
