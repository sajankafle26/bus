"use client";

import { useState } from "react";
import Link from "next/link";
import { Navigation, ClipboardCheck, Clock, Users, Bus } from "lucide-react";
import DriverTripActions from "@/components/DriverTripActions";

interface TripData {
  _id: string;
  routeId: { from: string; to: string; estimatedMinutes: number } | null;
  vehicleId: { name: string; plateNo: string; type: string; totalSeats: number } | null;
  driverId: string;
  secondaryDriverId?: string;
  date: string;
  departureTime: string;
  status: string;
  totalSeats: number;
  totalPassengers: number;
  boardedCount: number;
  currentUserId: string;
}

export default function DriverTripCard({ trip }: { trip: TripData }) {
  const [status, setStatus] = useState(trip.status);
  const isPrimary = trip.driverId === trip.currentUserId;

  const statusColor =
    status === "on_route"
      ? "bg-emerald-100 text-emerald-700 border-emerald-200"
      : status === "boarding"
      ? "bg-amber-100 text-amber-700 border-amber-200"
      : status === "completed"
      ? "bg-gray-100 text-gray-500 border-gray-200"
      : "bg-blue-100 text-blue-700 border-blue-200";

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="font-bold text-gray-900 text-lg">
            {trip.routeId?.from} → {trip.routeId?.to}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {trip.vehicleId?.plateNo} · {trip.vehicleId?.name}
          </div>
        </div>
        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${statusColor}`}>
          {status.replace("_", " ")}
        </span>
      </div>

      {!isPrimary && (
        <div className="mb-3 px-2 py-1 bg-blue-50 border border-blue-200 rounded-lg text-[10px] font-bold text-blue-700 uppercase tracking-wider inline-block">
          Assistant Driver
        </div>
      )}

      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="bg-gray-50 rounded-xl p-3 text-center">
          <Clock size={14} className="text-gray-400 mx-auto mb-1" />
          <div className="font-bold text-gray-900 text-sm">{trip.departureTime}</div>
          <div className="text-[10px] text-gray-400">Departure</div>
        </div>
        <div className="bg-gray-50 rounded-xl p-3 text-center">
          <Users size={14} className="text-gray-400 mx-auto mb-1" />
          <div className="font-bold text-gray-900 text-sm">
            {trip.boardedCount}/{trip.totalPassengers}
          </div>
          <div className="text-[10px] text-gray-400">Boarded</div>
        </div>
        <div className="bg-gray-50 rounded-xl p-3 text-center">
          <Navigation size={14} className="text-gray-400 mx-auto mb-1" />
          <div className="font-bold text-gray-900 text-sm">
            {trip.routeId?.estimatedMinutes} min
          </div>
          <div className="text-[10px] text-gray-400">Est. Time</div>
        </div>
      </div>

      {/* Progress bar for boarding */}
      {trip.totalPassengers > 0 && (
        <div className="mb-4">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-500 font-medium">Boarding Progress</span>
            <span className="font-bold text-gray-700">
              {Math.round((trip.boardedCount / trip.totalPassengers) * 100)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-emerald-500 h-2 rounded-full transition-all"
              style={{ width: `${(trip.boardedCount / trip.totalPassengers) * 100}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <Link
          href={`/driver/boarding?tripId=${trip._id}`}
          className="flex-1 py-2.5 bg-emerald-50 text-emerald-700 font-bold text-sm rounded-xl text-center hover:bg-emerald-100 transition-colors border border-emerald-100"
        >
          Boarding
        </Link>
        <Link
          href={`/driver/tracking`}
          className="flex-1 py-2.5 bg-gray-50 text-gray-700 font-bold text-sm rounded-xl text-center hover:bg-gray-100 transition-colors border border-gray-100"
        >
          Tracking
        </Link>
      </div>

      {/* Manual Status Update (offline fallback) */}
      {(status === "scheduled" || status === "boarding" || status === "on_route") && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <p className="text-[10px] text-gray-400 mb-2 uppercase tracking-wider font-bold">Quick Status Update</p>
          <DriverTripActions
            tripId={trip._id}
            currentStatus={status}
            isPrimary={isPrimary}
            onStatusChange={setStatus}
          />
        </div>
      )}
    </div>
  );
}
