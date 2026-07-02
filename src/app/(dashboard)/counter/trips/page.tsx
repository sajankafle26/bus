"use client";

import { useState, useEffect } from "react";
import { BusFront, Clock, MapPin, Users, Calendar, Loader2 } from "lucide-react";

interface Trip {
  _id: string;
  departureTime: string;
  arrivalTime: string;
  date: string;
  pricePerSeat: number;
  totalSeats: number;
  status: string;
  routeId: { from: string; to: string; stops: Array<{ city: string }> };
  vehicleId: { name: string; plateNo: string; type: string; totalSeats: number };
  operatorId: { name: string };
}

export default function CounterTripsPage() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTrips() {
      setLoading(true);
      try {
        const res = await fetch(`/api/counter/trips?date=${date}`);
        const data = await res.json();
        if (data.success) setTrips(data.trips);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    }
    fetchTrips();
  }, [date]);

  return (
    <div className="animate-fade-up">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Today&apos;s Trips</h1>
          <p className="text-sm font-medium text-gray-500">All scheduled trips for the selected date.</p>
        </div>
        <div className="flex items-center gap-2">
          <Calendar size={16} className="text-gray-400" />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 size={24} className="animate-spin text-amber-500" />
        </div>
      ) : trips.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
          <BusFront size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No trips scheduled for this date.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {trips.map((trip) => (
            <div
              key={trip._id}
              className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="font-bold text-gray-900 text-lg">
                    {trip.routeId.from} → {trip.routeId.to}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {trip.vehicleId?.plateNo} · {trip.vehicleId?.type} · {trip.operatorId?.name}
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                    trip.status === "scheduled"
                      ? "bg-blue-50 text-blue-600 border-blue-100"
                      : trip.status === "boarding"
                      ? "bg-amber-50 text-amber-600 border-amber-100"
                      : "bg-gray-50 text-gray-500 border-gray-100"
                  }`}
                >
                  {trip.status}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock size={14} className="text-gray-400" />
                  <div>
                    <div className="font-bold">{trip.departureTime}</div>
                    <div className="text-[10px] text-gray-400">Departure</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock size={14} className="text-gray-400" />
                  <div>
                    <div className="font-bold">{trip.arrivalTime}</div>
                    <div className="text-[10px] text-gray-400">Arrival</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Users size={14} className="text-gray-400" />
                  <div>
                    <div className="font-bold">{trip.totalSeats} seats</div>
                    <div className="text-[10px] text-gray-400">Capacity</div>
                  </div>
                </div>
              </div>

              {trip.routeId.stops?.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-1.5 text-[11px] text-gray-400 font-medium">
                    <MapPin size={11} />
                    Stops: {trip.routeId.stops.map((s) => s.city).join(" · ")}
                  </div>
                </div>
              )}

              <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                <div className="text-xs text-gray-400">Fare per seat</div>
                <div className="font-extrabold text-amber-600">Rs. {trip.pricePerSeat}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
