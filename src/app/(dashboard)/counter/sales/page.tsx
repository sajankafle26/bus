import { BarChart3, Calendar, TrendingUp, Ticket } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Sales Report | SabariNepal Counter",
};

export default async function CounterSalesPage() {
  const session = await auth();
  const userId = (session?.user as { id?: string })?.id;

  await connectDB();

  // Last 7 days
  const dates: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().slice(0, 10));
  }

  const startDate = dates[0] + "T00:00:00";
  const endDate = dates[dates.length - 1] + "T23:59:59";

  // All counter bookings in the last 7 days
  const bookings = userId
    ? await Booking.find({
        userId,
        paymentMethod: "cash",
        createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) },
      })
        .populate({ path: "tripId", select: "departureTime routeId", populate: { path: "routeId", select: "from to" } })
        .sort({ createdAt: -1 })
        .lean()
    : [];

  // Aggregate by date
  const dailyStats = dates.map((date) => {
    const dayBookings = bookings.filter(
      (b: { createdAt?: Date }) => b.createdAt?.toISOString().slice(0, 10) === date
    );
    const totalAmount = dayBookings.reduce((sum: number, b: { totalAmount?: number }) => sum + (b.totalAmount || 0), 0);
    const totalSeats = dayBookings.reduce((sum: number, b: { seats?: string[] }) => sum + (b.seats?.length || 0), 0);
    return {
      date,
      displayDate: new Date(date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
      bookings: dayBookings.length,
      seats: totalSeats,
      revenue: totalAmount,
    };
  });

  const totalRevenue = dailyStats.reduce((s, d) => s + d.revenue, 0);
  const totalBookings = dailyStats.reduce((s, d) => s + d.bookings, 0);
  const totalSeats = dailyStats.reduce((s, d) => s + d.seats, 0);
  const maxRevenue = Math.max(...dailyStats.map((d) => d.revenue), 1);

  return (
    <div className="animate-fade-up">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Sales Report</h1>
        <p className="text-sm font-medium text-gray-500">Last 7 days counter performance</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center border border-amber-500/10">
            <Ticket size={24} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Total Bookings</div>
            <div className="text-2xl font-extrabold text-gray-900">{totalBookings}</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center border border-purple-500/10">
            <TrendingUp size={24} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Seats Sold</div>
            <div className="text-2xl font-extrabold text-gray-900">{totalSeats}</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center border border-emerald-500/10">
            <BarChart3 size={24} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Total Revenue</div>
            <div className="text-xl font-extrabold text-gray-900">Rs. {totalRevenue.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-8">
        <h2 className="text-lg font-bold text-gray-900 mb-6">Daily Revenue</h2>
        <div className="flex items-end gap-3 h-48">
          {dailyStats.map((day) => (
            <div key={day.date} className="flex-1 flex flex-col items-center gap-2">
              <div className="text-[10px] font-bold text-gray-500">
                {day.revenue > 0 ? `Rs.${day.revenue.toLocaleString()}` : "-"}
              </div>
              <div
                className="w-full bg-amber-500 rounded-t-lg transition-all hover:bg-amber-600"
                style={{
                  height: `${day.revenue > 0 ? Math.max((day.revenue / maxRevenue) * 100, 4) : 2}%`,
                }}
              />
              <div className="text-[10px] font-semibold text-gray-500 text-center">
                {day.displayDate}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Detailed Breakdown</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-bold border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Bookings</th>
                <th className="px-6 py-4">Seats</th>
                <th className="px-6 py-4 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {dailyStats.map((day) => (
                <tr key={day.date} className="hover:bg-gray-50/50">
                  <td className="px-6 py-4 font-bold text-gray-900 flex items-center gap-2">
                    <Calendar size={14} className="text-gray-400" />
                    {day.displayDate}
                  </td>
                  <td className="px-6 py-4 font-bold text-gray-700">{day.bookings}</td>
                  <td className="px-6 py-4 font-bold text-gray-700">{day.seats}</td>
                  <td className="px-6 py-4 font-extrabold text-right text-amber-600">
                    Rs. {day.revenue.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
