import { ClipboardCheck, Clock, Users, Bus } from "lucide-react";
import Link from "next/link";
import { connectDB } from "@/lib/db";
import { Trip } from "@/models/Trip";
import { Booking } from "@/models/Booking";
import { auth } from "@/auth";
import "@/models/Route";
import "@/models/Vehicle";
import DriverTripCard from "@/components/DriverTripCard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Driver Dashboard | SabariNepal",
};

export default async function DriverDashboardPage() {
  const session = await auth();
  const driverId = (session?.user as { id?: string })?.id;

  await connectDB();

  const today = new Date().toISOString().slice(0, 10);

  let assignedTrips: Array<{
    _id: string;
    routeId: { from: string; to: string; estimatedMinutes: number } | null;
    vehicleId: { name: string; plateNo: string; type: string; totalSeats: number } | null;
    driverId: string;
    secondaryDriverId?: string;
    date: string;
    departureTime: string;
    status: string;
    totalSeats: number;
  }> = [];
  if (driverId) {
    assignedTrips = await Trip.find({
      $or: [
        { driverId, date: today },
        { secondaryDriverId: driverId, date: today },
      ],
    })
      .populate("routeId", "from to estimatedMinutes")
      .populate("vehicleId", "name plateNo type totalSeats")
      .sort({ departureTime: 1 })
      .lean();
  }

  // Get booking counts for each trip
  const tripsWithCounts = await Promise.all(
    assignedTrips.map(async (trip) => {
      const bookings = await Booking.find({
        tripId: trip._id,
        status: "confirmed",
      })
        .select("seats boarded")
        .lean();

      const totalPassengers = bookings.reduce(
        (sum, b) => sum + (b.seats?.length || 0),
        0
      );
      const boardedCount = bookings.filter((b) => b.boarded).length;

      return {
        ...trip,
        totalPassengers,
        boardedCount,
      };
    })
  );

  return (
    <div className="animate-fade-up">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Driver Dashboard</h1>
        <p className="text-sm font-medium text-gray-500">
          Your assigned trips for today. {today}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center border border-emerald-500/10">
            <Bus size={24} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">
              Today&apos;s Trips
            </div>
            <div className="text-2xl font-extrabold text-gray-900">{assignedTrips.length}</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center border border-blue-500/10">
            <Users size={24} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">
              Total Passengers
            </div>
            <div className="text-2xl font-extrabold text-gray-900">
              {tripsWithCounts.reduce((s, t) => s + t.totalPassengers, 0)}
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center border border-amber-500/10">
            <ClipboardCheck size={24} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">
              Boarded
            </div>
            <div className="text-2xl font-extrabold text-gray-900">
              {tripsWithCounts.reduce((s, t) => s + t.boardedCount, 0)}
            </div>
          </div>
        </div>
      </div>

      {/* Trip Cards */}
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Today&apos;s Trips</h2>
      </div>

      {tripsWithCounts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <Bus size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No trips assigned for today.</p>
          <p className="text-xs text-gray-400 mt-1">Contact your operator to get trips assigned.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {tripsWithCounts.map((trip) => (
            <DriverTripCard
              key={trip._id}
              trip={{
                ...trip,
                currentUserId: driverId || "",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
