import { Ticket, Wallet, Users, TrendingUp } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";
import { auth } from "@/auth";
import "@/models/Route";
import "@/models/Vehicle";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Counter Dashboard | SabariNepal",
};

export default async function CounterDashboardPage() {
  try {
    const session = await auth();
    const userId = (session?.user as { id?: string })?.id;

  await connectDB();

  const today = new Date().toISOString().slice(0, 10);

  // Today's counter bookings (cash bookings made by this counter agent)
  const todayBookings = userId
    ? await Booking.find({
        userId,
        paymentMethod: "cash",
        createdAt: { $gte: new Date(today + "T00:00:00"), $lt: new Date(today + "T23:59:59") },
      })
        .populate({ path: "tripId", select: "departureTime routeId", populate: { path: "routeId", select: "from to" } })
        .sort({ createdAt: -1 })
        .lean()
    : [];

  const totalRevenue = todayBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const totalSeats = todayBookings.reduce((sum, b) => sum + (b.seats?.length || 0), 0);
  const confirmedBookings = todayBookings.filter((b) => b.status === "confirmed").length;
  const pendingBookings = todayBookings.filter((b) => b.status === "pending").length;

  return (
    <div className="animate-fade-up">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Counter Dashboard</h1>
        <p className="text-sm font-medium text-gray-500">
          Quick booking for walk-in passengers. {today}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0 border border-amber-500/10">
            <Ticket size={24} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">
              Today&apos;s Bookings
            </div>
            <div className="text-2xl font-extrabold text-gray-900">{todayBookings.length}</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-500/10">
            <Users size={24} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">
              Seats Sold
            </div>
            <div className="text-2xl font-extrabold text-gray-900">{totalSeats}</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-xl bg-brand/10 text-brand flex items-center justify-center shrink-0 border border-brand/10">
            <Wallet size={24} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">
              Cash Collected
            </div>
            <div className="text-xl font-extrabold text-gray-900">Rs. {totalRevenue.toLocaleString()}</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center shrink-0 border border-purple-500/10">
            <TrendingUp size={24} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">
              Confirmed / Pending
            </div>
            <div className="text-2xl font-extrabold text-gray-900">
              {confirmedBookings} / {pendingBookings}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-8">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Recent Counter Bookings</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-bold border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Booking Ref</th>
                <th className="px-6 py-4">Passenger</th>
                <th className="px-6 py-4">Route</th>
                <th className="px-6 py-4">Seats</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {todayBookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    No counter bookings today. Start by creating a new booking.
                  </td>
                </tr>
              ) : (
                todayBookings.map((booking: {
                _id: string;
                bookingRef: string;
                passengers: Array<{ name: string; seat: string }>;
                seats: string[];
                boardingPoint: string;
                droppingPoint: string;
                totalAmount: number;
                status: string;
              }) => (
                  <tr key={booking._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-brand">{booking.bookingRef}</td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900">{booking.passengers?.[0]?.name || "N/A"}</div>
                      <div className="text-xs text-gray-500">{booking.passengers?.[0]?.seat}</div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {booking.boardingPoint} → {booking.droppingPoint}
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-800">{booking.seats?.join(", ")}</td>
                    <td className="px-6 py-4 font-bold text-gray-900">Rs. {booking.totalAmount}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                          booking.status === "confirmed"
                            ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                            : "bg-amber-50 text-amber-600 border-amber-100"
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <a
          href="/counter/booking"
          className="group bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-8 text-white shadow-lg shadow-amber-500/20 hover:shadow-xl hover:shadow-amber-500/30 transition-all hover:-translate-y-1"
        >
          <Ticket size={32} className="mb-4 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold mb-2">New Counter Booking</h3>
          <p className="text-amber-100 text-sm">
            Book seats for walk-in passengers. Quick and simple.
          </p>
        </a>

        <a
          href="/counter/sales"
          className="group bg-white rounded-2xl border border-gray-100 p-8 shadow-sm hover:shadow-md transition-all hover:-translate-y-1"
        >
          <TrendingUp size={32} className="mb-4 text-brand group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">View Sales Report</h3>
          <p className="text-gray-500 text-sm">
            Check your daily and weekly sales performance.
          </p>
        </a>
      </div>
    </div>
  );
  } catch (error) {
    return (
      <div className="animate-fade-up">
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Counter Dashboard</h1>
          <p className="text-sm font-medium text-gray-500">Quick booking for walk-in passengers.</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
          <p className="text-gray-500">Loading dashboard data...</p>
        </div>
      </div>
    );
  }
}
