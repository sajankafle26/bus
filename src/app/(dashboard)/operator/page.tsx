import Link from "next/link";
import { Bus, Users, Ticket, Wallet, TrendingUp } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Trip } from "@/models/Trip";
import { Booking } from "@/models/Booking";
import { Vehicle } from "@/models/Vehicle";
import { auth } from "@/auth";
import "@/models/Route";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Operator Dashboard | SabariNepal",
};

export default async function OperatorDashboardPage() {
  try {
    const session = await auth();
    const operatorId = (session?.user as { id?: string })?.id;

  await connectDB();

  const today = new Date().toISOString().slice(0, 10);

  // Fetch all operator data in parallel
  const [activeTrips, totalVehicles, todayBookings, todayBookingsData] = await Promise.all([
    // Today's trips
    operatorId
      ? Trip.find({ operatorId, date: today })
          .populate("routeId", "from to")
          .populate("vehicleId", "name plateNo type")
          .sort({ departureTime: 1 })
          .lean()
      : [],
    // Total vehicles
    operatorId ? Vehicle.countDocuments({ operatorId }) : 0,
    // Today's bookings for this operator's trips
    operatorId
      ? Booking.find({
          status: "confirmed",
          tripId: { $in: (await Trip.find({ operatorId, date: today }).select("_id").lean()).map((t) => t._id) },
        }).lean()
      : [],
    // Today's trips with IDs for booking lookup
    operatorId ? Trip.find({ operatorId, date: today }).select("_id").lean() : [],
  ]);

  // Compute stats from real data
  const todayBookingCount = todayBookings.length;
  const todayPassengers = todayBookings.reduce(
    (sum, b) => sum + (b.seats?.length || 0),
    0
  );
  const todayRevenue = todayBookings.reduce(
    (sum, b) => sum + (b.totalAmount || 0),
    0
  );

  // Compute booked seats per trip dynamically
  const tripIds = todayBookingsData.map((t) => t._id);
  const tripBookingCounts: Record<string, number> = {};
  todayBookings.forEach((b) => {
    const tid = b.tripId?.toString() || "";
    tripBookingCounts[tid] = (tripBookingCounts[tid] || 0) + (b.seats?.length || 0);
  });

  return (
    <div className="animate-fade-up">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Operator Dashboard</h1>
        <p className="text-sm font-medium text-gray-500">Manage your fleet, trips, and view earnings.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-500/10">
            <Bus size={24} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">Total Vehicles</div>
            <div className="text-2xl font-extrabold text-gray-900">{totalVehicles}</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-500/10">
            <Ticket size={24} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">Today&apos;s Bookings</div>
            <div className="text-2xl font-extrabold text-gray-900">{todayBookingCount}</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center shrink-0 border border-purple-500/10">
            <Users size={24} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">Today&apos;s Passengers</div>
            <div className="text-2xl font-extrabold text-gray-900">{todayPassengers.toLocaleString()}</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-xl bg-brand/10 text-brand flex items-center justify-center shrink-0 border border-brand/10">
            <Wallet size={24} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">Today&apos;s Revenue</div>
            <div className="text-xl font-extrabold text-gray-900">
              Rs. {todayRevenue >= 1000 ? `${(todayRevenue / 1000).toFixed(1)}K` : todayRevenue.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Active Trips */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <TrendingUp size={18} className="text-brand" /> Active Trips (Today)
          </h2>
          <Link href="/operator/trips" className="text-sm text-brand font-bold hover:underline">View All</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-bold border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Vehicle</th>
                <th className="px-6 py-4">Route</th>
                <th className="px-6 py-4">Departure Time</th>
                <th className="px-6 py-4">Booked Seats</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {activeTrips.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">No active trips scheduled for today.</td>
                </tr>
              ) : (
                activeTrips.map((trip: { _id: string; vehicleId?: { plateNo?: string }; routeId?: { from?: string; to?: string }; departureTime: string; totalSeats: number }) => {
                  const bookedCount = tripBookingCounts[trip._id?.toString()] || 0;
                  const totalCount = trip.totalSeats || 0;
                  const percentage = totalCount > 0 ? (bookedCount / totalCount) * 100 : 0;

                  return (
                    <tr key={trip._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-gray-900">{trip.vehicleId?.plateNo || "N/A"}</td>
                      <td className="px-6 py-4 text-gray-600">{trip.routeId?.from} &rarr; {trip.routeId?.to}</td>
                      <td className="px-6 py-4 text-gray-600 font-bold">{trip.departureTime}</td>
                      <td className="px-6 py-4">
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div className="bg-emerald-500 h-2.5 rounded-full" style={{ width: `${percentage}%` }}></div>
                        </div>
                        <span className="text-xs text-gray-500 mt-1 block">{bookedCount} / {totalCount}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link href={`/operator/trips/${trip._id}`} className="text-indigo-600 font-bold hover:underline text-xs">
                          Manage
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
  } catch (error) {
    return (
      <div className="animate-fade-up">
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Operator Dashboard</h1>
          <p className="text-sm font-medium text-gray-500">Manage your fleet, trips, and view earnings.</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
          <p className="text-gray-500">Loading dashboard data...</p>
        </div>
      </div>
    );
  }
}
