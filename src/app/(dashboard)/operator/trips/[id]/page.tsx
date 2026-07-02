import Link from "next/link";
import { ArrowLeft, Users, User, Armchair, Calendar, Clock, Ticket } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Trip } from "@/models/Trip";
import { Booking } from "@/models/Booking";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import "@/models/Route";
import "@/models/Vehicle";
import "@/models/User";

export const dynamic = "force-dynamic";

export default async function TripManagePage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const tripId = params.id;
  const session = await auth();
  
  if (!session?.user || (session.user as any).role !== "operator") {
    redirect("/login");
  }

  await connectDB();

  const trip = await Trip.findById(tripId)
    .populate("routeId")
    .populate("vehicleId")
    .lean();

  if (!trip) {
    return (
      <div className="p-8 text-center text-gray-500">Trip not found.</div>
    );
  }

  // Ensure this operator owns the trip
  if (trip.operatorId.toString() !== session.user.id) {
    return (
      <div className="p-8 text-center text-red-500 font-bold">Unauthorized. This trip belongs to another operator.</div>
    );
  }

  // Fetch all confirmed bookings for this trip
  const bookings = await Booking.find({ tripId: trip._id, status: "confirmed" })
    .populate("userId", "name phone email")
    .sort({ createdAt: 1 })
    .lean();

  // Extract flat list of passengers for the table
  const passengerManifest: any[] = [];
  bookings.forEach((booking: any) => {
    if (booking.passengers && booking.passengers.length > 0) {
      booking.passengers.forEach((p: any) => {
        passengerManifest.push({
          seat: p.seat,
          name: p.name,
          age: p.age,
          gender: p.gender,
          bookedBy: booking.userId,
          bookingRef: booking.bookingRef
        });
      });
    }
  });

  // Sort passengers by seat alphabetically (optional, useful for bus layouts)
  passengerManifest.sort((a, b) => a.seat.localeCompare(b.seat));

  return (
    <div className="animate-fade-up">
      <div className="mb-6 flex items-center gap-4">
        <Link href="/operator" className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:text-brand hover:border-brand/30 hover:bg-brand/5 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Trip Manifest</h1>
          <p className="text-sm font-medium text-gray-500">Manage passengers and view booking details.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="md:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col md:flex-row justify-between gap-6">
          <div>
            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Route</div>
            <div className="text-xl font-extrabold text-brand">{trip.routeId?.from} &rarr; {trip.routeId?.to}</div>
            <div className="mt-4 flex items-center gap-4 text-sm font-medium text-gray-600">
              <span className="flex items-center gap-1.5"><Calendar size={16} className="text-gray-400"/> {trip.date}</span>
              <span className="flex items-center gap-1.5"><Clock size={16} className="text-gray-400"/> {trip.departureTime}</span>
            </div>
          </div>
          <div className="md:text-right border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6">
            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Vehicle</div>
            <div className="text-xl font-bold text-gray-900">{trip.vehicleId?.plateNo || "Unassigned"}</div>
            <div className="text-sm font-medium text-gray-500 mt-1">{trip.vehicleId?.type} • {trip.vehicleId?.name}</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-brand to-brand-light rounded-2xl shadow-sm p-6 text-white flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Armchair size={20} />
            </div>
            <div className="text-sm font-bold opacity-90 uppercase tracking-wider">Occupancy</div>
          </div>
          <div className="text-4xl font-extrabold">
            {passengerManifest.length} <span className="text-xl font-medium opacity-80">/ {trip.totalSeats}</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Users size={20} className="text-brand" /> 
            Passenger List
          </h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-bold border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Seat No</th>
                <th className="px-6 py-4">Passenger Name</th>
                <th className="px-6 py-4">Age / Gender</th>
                <th className="px-6 py-4">Booked By (Contact)</th>
                <th className="px-6 py-4">Booking Ref</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {passengerManifest.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    <User size={48} className="mx-auto mb-3 opacity-20" />
                    No passengers have booked this trip yet.
                  </td>
                </tr>
              ) : (
                passengerManifest.map((p, index) => (
                  <tr key={index} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 text-gray-900 font-bold border border-gray-200">
                        {p.seat}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-900">{p.name}</td>
                    <td className="px-6 py-4 text-gray-600 capitalize">
                      {p.age} Yrs, {p.gender}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900">{p.bookedBy?.name || "Unknown"}</div>
                      <div className="text-xs text-gray-500">{p.bookedBy?.phone || p.bookedBy?.email || "-"}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold font-mono bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-md border border-indigo-100">
                        {p.bookingRef}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
