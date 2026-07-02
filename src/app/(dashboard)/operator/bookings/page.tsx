"use client";

import { Ticket, Search, Filter, Calendar, X, Loader2 } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { useSocket } from "@/components/providers/SocketProvider";

export default function OperatorBookingsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");

  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { socket, isConnected } = useSocket();

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== "All") params.set("status", statusFilter);
      if (dateFilter) params.set("date", dateFilter);
      if (searchTerm) params.set("search", searchTerm);

      const res = await fetch(`/api/bookings/operator?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setBookings(data.bookings);
      } else {
        setError(data.error);
      }
    } catch {
      setError("Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, dateFilter, searchTerm]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  useEffect(() => {
    if (!socket || !isConnected) return;
    const handleDataChange = () => fetchBookings();
    socket.on("booking-change", handleDataChange);
    socket.on("trip-change", handleDataChange);
    return () => {
      socket.off("booking-change", handleDataChange);
      socket.off("trip-change", handleDataChange);
    };
  }, [socket, isConnected, fetchBookings]);

  const hasActiveFilters = searchTerm || statusFilter !== "All" || dateFilter;

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setDateFilter("");
  };

  return (
    <div className="animate-fade-up">
      <div className="mb-8 flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Passenger Bookings</h1>
            <p className="text-sm font-medium text-gray-500">View and manage all tickets booked for your trips.</p>
          </div>

          <div className="flex items-center gap-2 bg-brand/5 border border-brand/10 px-4 py-2 rounded-xl">
            <Ticket size={16} className="text-brand" />
            <span className="text-sm font-bold text-brand">{bookings.length} booking{bookings.length !== 1 ? "s" : ""} found</span>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by ID, name, or route..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white border border-gray-200 rounded-xl py-2.5 pl-9 pr-4 text-sm focus:outline-none focus:border-brand w-full transition-all"
            />
          </div>

          <div className="relative">
            <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-white border border-gray-200 rounded-xl py-2.5 pl-9 pr-4 text-sm focus:outline-none focus:border-brand font-medium text-gray-700 transition-all"
            />
          </div>

          <div className="relative">
            <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border border-gray-200 rounded-xl py-2.5 pl-9 pr-8 text-sm focus:outline-none focus:border-brand appearance-none font-medium text-gray-700 transition-all"
            >
              <option value="All">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-red-100 bg-red-50 text-red-600 text-xs font-bold hover:bg-red-100 transition-colors"
            >
              <X size={14} /> Clear Filters
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 font-medium">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center p-12">
            <Loader2 className="animate-spin text-brand" size={32} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-bold border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Ticket ID</th>
                  <th className="px-6 py-4">Passenger Info</th>
                  <th className="px-6 py-4">Trip Details</th>
                  <th className="px-6 py-4">Seats</th>
                  <th className="px-6 py-4">Payment</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500 font-medium">
                      No bookings found matching your filters.
                    </td>
                  </tr>
                ) : (
                  bookings.map((booking: any) => {
                    const trip = booking.tripId;
                    const status = booking.status === "cancelled" ? "Cancelled"
                      : booking.paymentStatus === "paid" ? "Paid"
                      : "Pending";
                    return (
                      <tr key={booking._id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 font-bold text-brand">{booking.bookingRef}</td>
                        <td className="px-6 py-4">
                          <div className="font-bold text-gray-900">
                            {booking.passengers?.[0]?.name || "Walk-in"}
                          </div>
                          <div className="text-xs text-gray-500">
                            {booking.passengers?.length || 0} passenger(s)
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">
                            {trip?.routeId?.from} → {trip?.routeId?.to}
                          </div>
                          <div className="text-[11px] font-bold text-gray-500 mt-0.5">
                            {trip?.date} • {trip?.departureTime}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-bold text-gray-800">
                          {booking.seats?.join(", ")}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                            booking.paymentMethod === "cash"
                              ? "bg-amber-50 text-amber-600"
                              : "bg-emerald-50 text-emerald-600"
                          }`}>
                            {booking.paymentMethod}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                            status === "Paid" ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                            status === "Pending" ? "bg-amber-50 text-amber-600 border-amber-100" :
                            "bg-red-50 text-red-600 border-red-100"
                          }`}>
                            {status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
