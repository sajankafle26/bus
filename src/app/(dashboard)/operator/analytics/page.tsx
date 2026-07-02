"use client";

import { useState, useEffect } from "react";
import { BarChart3, TrendingUp, MapPin, Users, Loader2, Calendar } from "lucide-react";

interface RouteRevenue {
  route: string;
  from: string;
  to: string;
  revenue: number;
  bookings: number;
  passengers: number;
}

interface TripOccupancy {
  tripId: string;
  route: string;
  date: string;
  booked: number;
  total: number;
  occupancy: number;
}

interface PopularRoute {
  route: string;
  from: string;
  to: string;
  bookings: number;
  passengers: number;
}

interface DayData {
  date: string;
  revenue: number;
  bookings: number;
}

interface Analytics {
  summary: {
    totalRevenue: number;
    totalBookings: number;
    totalPassengers: number;
    avgOccupancy: number;
    totalTrips: number;
    days: number;
  };
  revenueByRoute: RouteRevenue[];
  occupancyByTrip: TripOccupancy[];
  popularRoutes: PopularRoute[];
  revenueOverTime: DayData[];
}

export default function OperatorAnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    async function fetchAnalytics() {
      setLoading(true);
      try {
        const res = await fetch(`/api/operator/analytics?days=${days}`);
        const data = await res.json();
        if (data.success) {
          setAnalytics(data.analytics);
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, [days]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="animate-spin text-brand" size={32} />
      </div>
    );
  }

  if (!analytics) {
    return <div className="text-center py-12 text-gray-500">Failed to load analytics</div>;
  }

  const { summary, revenueByRoute, occupancyByTrip, popularRoutes, revenueOverTime } = analytics;

  const maxRevenue = Math.max(...revenueOverTime.map((d) => d.revenue), 1);
  const maxBarRevenue = Math.max(...revenueByRoute.map((r) => r.revenue), 1);

  return (
    <div className="animate-fade-up">
      <div className="mb-8 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Analytics</h1>
          <p className="text-sm font-medium text-gray-500">Revenue, occupancy, and route performance.</p>
        </div>
        <div className="flex items-center gap-2">
          <Calendar size={14} className="text-gray-400" />
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="border border-gray-200 rounded-xl py-2 px-3 text-sm font-medium focus:outline-none focus:border-brand"
          >
            <option value={7}>Last 7 days</option>
            <option value={14}>Last 14 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">Revenue</div>
          <div className="text-2xl font-extrabold text-gray-900">
            Rs. {summary.totalRevenue >= 100000
              ? `${(summary.totalRevenue / 100000).toFixed(1)}L`
              : summary.totalRevenue.toLocaleString()}
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">Bookings</div>
          <div className="text-2xl font-extrabold text-gray-900">{summary.totalBookings}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">Passengers</div>
          <div className="text-2xl font-extrabold text-gray-900">{summary.totalPassengers}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">Avg Occupancy</div>
          <div className="text-2xl font-extrabold text-gray-900">{summary.avgOccupancy}%</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Revenue Over Time */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp size={16} className="text-brand" /> Revenue Over Time
          </h3>
          {revenueOverTime.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No data</p>
          ) : (
            <div className="flex items-end gap-1 h-40">
              {revenueOverTime.map((day) => (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-1 group relative">
                  <div className="absolute -top-8 bg-gray-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                    Rs. {day.revenue.toLocaleString()}
                  </div>
                  <div
                    className="w-full bg-brand/80 rounded-t hover:bg-brand transition-colors"
                    style={{ height: `${(day.revenue / maxRevenue) * 100}%`, minHeight: 2 }}
                  />
                  <span className="text-[8px] text-gray-400 -rotate-45 origin-top-left whitespace-nowrap">
                    {day.date.slice(5)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Revenue by Route */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart3 size={16} className="text-brand" /> Revenue by Route
          </h3>
          {revenueByRoute.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No data</p>
          ) : (
            <div className="space-y-3">
              {revenueByRoute.slice(0, 8).map((r) => (
                <div key={r.route}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-gray-700">{r.route}</span>
                    <span className="font-bold text-gray-900">Rs. {r.revenue.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                      className="bg-brand h-2 rounded-full"
                      style={{ width: `${(r.revenue / maxBarRevenue) * 100}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-gray-400 mt-0.5">
                    {r.bookings} bookings · {r.passengers} passengers
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Popular Routes */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <MapPin size={16} className="text-brand" /> Popular Routes
          </h3>
          {popularRoutes.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No data</p>
          ) : (
            <div className="space-y-3">
              {popularRoutes.map((r, i) => (
                <div key={r.route} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-8 h-8 rounded-lg bg-brand/10 text-brand flex items-center justify-center text-sm font-extrabold">
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-gray-900 text-sm">{r.route}</div>
                    <div className="text-[10px] text-gray-500">{r.passengers} passengers</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-900 text-sm">{r.bookings}</div>
                    <div className="text-[10px] text-gray-500">bookings</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Occupancy by Trip */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Users size={16} className="text-brand" /> Trip Occupancy
          </h3>
          {occupancyByTrip.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No data</p>
          ) : (
            <div className="space-y-3">
              {occupancyByTrip.slice(0, 10).map((t) => (
                <div key={t.tripId}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-gray-700">{t.route}</span>
                    <span className="font-bold text-gray-900">{t.occupancy}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        t.occupancy >= 80 ? "bg-emerald-500" : t.occupancy >= 50 ? "bg-amber-500" : "bg-red-400"
                      }`}
                      style={{ width: `${t.occupancy}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-gray-400 mt-0.5">
                    {t.booked}/{t.total} seats · {t.date}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
