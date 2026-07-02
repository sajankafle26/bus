import { Ticket, Clock, CreditCard, ExternalLink, BusFront, Calendar, MapPin } from "lucide-react";
import { auth } from "@/auth";
import Link from "next/link";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";
import "@/models/Route";
import "@/models/Vehicle";
import "@/models/Trip";
import { PassengerLiveBusWidget, PassengerTicketActions } from "./ClientComponents";

export default async function PassengerDashboard() {
  const session = await auth();
  const userName = session?.user?.name?.split(" ")[0] || "Passenger";

  let stats = { total: 0, upcoming: 0, spent: 0 };
  let recentBookings: any[] = [];

  try {
    await connectDB();
    const bookings = await Booking.find({ userId: (session?.user as any)?.id })
      .populate({
        path: "tripId",
        populate: [
          { path: "routeId", select: "from to date distanceKm estimatedMinutes" },
          { path: "vehicleId", select: "name plateNo type operatorId", populate: { path: "operatorId", select: "name" } }
        ]
      })
      .sort({ createdAt: -1 })
      .lean();

    stats.total = bookings.length;
    stats.upcoming = bookings.filter((b: any) => 
      ["scheduled","boarding","on_route"].includes(b.tripId?.status)
    ).length;
    stats.spent = bookings.reduce((sum: number, b: any) => sum + (b.totalAmount || 0), 0);
    recentBookings = bookings.slice(0, 5).map((b: any) => ({
      ...b,
      _id: b._id.toString(),
      userId: b.userId?.toString(),
      tripId: b.tripId ? {
        ...b.tripId,
        _id: b.tripId._id?.toString(),
        routeId: b.tripId.routeId ? { ...b.tripId.routeId, _id: b.tripId.routeId._id?.toString() } : null,
        vehicleId: b.tripId.vehicleId ? {
          ...b.tripId.vehicleId,
          _id: b.tripId.vehicleId._id?.toString(),
          operatorId: b.tripId.vehicleId.operatorId ? {
            ...b.tripId.vehicleId.operatorId,
            _id: b.tripId.vehicleId.operatorId._id?.toString()
          } : null
        } : null,
      } : null,
    }));
  } catch (e) {
    // fallback to zeros if db fails
  }

  const statusColors: Record<string, string> = {
    confirmed: "bg-brand/10 text-brand border-brand/20",
    completed: "bg-emerald-50 text-emerald-600 border-emerald-100",
    cancelled: "bg-red-50 text-red-600 border-red-100",
    pending: "bg-amber-50 text-amber-600 border-amber-100",
    on_route: "bg-blue-50 text-blue-600 border-blue-100",
  };

  return (
    <div className="max-w-5xl animate-fade-up">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">
          Welcome back, {userName}! 👋
        </h1>
        <p className="text-sm font-medium text-gray-500">
          Manage your bookings, track your trips, and download your tickets.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-brand/10 to-brand/5 text-brand flex items-center justify-center shrink-0 border border-brand/10">
            <Ticket size={24} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">Total Bookings</div>
            <div className="text-3xl font-extrabold text-gray-900">{stats.total}</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-500/10">
            <Clock size={24} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">Upcoming Trips</div>
            <div className="text-3xl font-extrabold text-gray-900">{stats.upcoming}</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500/10 to-purple-500/5 text-purple-600 flex items-center justify-center shrink-0 border border-purple-500/10">
            <CreditCard size={24} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">Total Spent</div>
            <div className="text-3xl font-extrabold text-gray-900">Rs. {stats.spent.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Live Bus Widget */}
      <div className="mb-4 flex items-center gap-2">
        <MapPin size={18} className="text-emerald-500" />
        <h2 className="text-lg font-bold text-gray-900">Live Bus Tracking</h2>
        <span className="text-xs text-gray-400 font-medium">(auto-shows when your bus is on route)</span>
      </div>
      <PassengerLiveBusWidget />

      {/* Recent Bookings Table */}
      <div className="flex items-center justify-between mb-4 mt-2">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <Calendar size={18} className="text-brand" /> My Bookings
        </h2>
        <Link
          href="/passenger/tickets"
          className="text-sm text-brand font-bold hover:text-brand-light flex items-center gap-1.5 group transition-colors"
        >
          View All <ExternalLink size={14} className="group-hover:scale-110 transition-transform" />
        </Link>
      </div>

      {recentBookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
          <div className="w-20 h-20 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-4">
            <BusFront size={32} className="text-gray-300" />
          </div>
          <h3 className="font-bold text-gray-700 mb-2">No bookings yet</h3>
          <p className="text-sm text-gray-400 mb-6">Book your first trip and it will appear here.</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand text-white font-bold rounded-xl text-sm hover:bg-brand-light transition-colors"
          >
            Browse Trips →
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-bold border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Booking Ref</th>
                  <th className="px-6 py-4">Route</th>
                  <th className="px-6 py-4">Date & Time</th>
                  <th className="px-6 py-4">Seats</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentBookings.map((booking) => {
                  const trip = booking.tripId;
                  const isLive = trip?.status === "on_route";
                  const status = booking.status || "pending";
                  return (
                    <tr key={booking._id} className={`hover:bg-gray-50/50 transition-colors ${isLive ? "bg-emerald-50/20" : ""}`}>
                      <td className="px-6 py-4 font-bold text-brand font-mono text-xs">{booking.bookingRef}</td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-900 text-sm">{trip?.routeId?.from} → {trip?.routeId?.to}</div>
                        <div className="text-xs text-gray-400 mt-0.5">{trip?.vehicleId?.name}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-700 text-sm">{trip?.date}</div>
                        <div className="text-xs text-gray-400">{trip?.departureTime}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-brand">{booking.seats?.join(", ")}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${statusColors[status] || statusColors.pending}`}>
                          {isLive && <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />}
                          {isLive ? "Live" : status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {/* Client component handles PDF download + track button */}
                        <PassengerTicketActions booking={booking} isLive={isLive} tripId={trip?._id} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
