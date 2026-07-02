"use client";

import { Calendar, Download, Eye, ExternalLink, Loader2, Navigation, QrCode, X } from "lucide-react";
import { useEffect, useRef, useState, useCallback } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import Link from "next/link";
import { useSocket } from "@/components/providers/SocketProvider";

export default function PassengerTicketsPage() {
  const ticketRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [qrBooking, setQrBooking] = useState<any>(null);
  
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { socket, isConnected } = useSocket();

  const fetchBookings = useCallback(async () => {
    try {
      const res = await fetch("/api/bookings/passenger");
      const data = await res.json();
      if (data.success) {
        setBookings(data.bookings);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError("Failed to load tickets");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  useEffect(() => {
    if (!socket || !isConnected) return;
    const handleDataChange = () => {
      fetchBookings();
    };
    socket.on("trip-change", handleDataChange);
    socket.on("booking-change", handleDataChange);
    return () => {
      socket.off("trip-change", handleDataChange);
      socket.off("booking-change", handleDataChange);
    };
  }, [socket, isConnected, fetchBookings]);

  const handleDownload = async (booking: any) => {
    setSelectedBooking(booking);
    
    // Give state time to update the hidden ticket template
    setTimeout(async () => {
      if (!ticketRef.current) return;
      
      setIsDownloading(true);
      try {
        const element = ticketRef.current;
        element.style.display = "block";
        
        const canvas = await html2canvas(element, {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff"
        });
        
        element.style.display = "none";

        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF("p", "mm", "a4");
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        
        pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
        pdf.save(`SabariNepal_Ticket_${booking.bookingRef}.pdf`);
      } catch (error) {
        console.error("Error generating PDF:", error);
      } finally {
        setIsDownloading(false);
      }
    }, 100);
  };

  return (
    <div className="animate-fade-up">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">My Tickets</h1>
        <p className="text-sm font-medium text-gray-500">View all your past and upcoming journeys.</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 font-medium">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center p-12">
            <Loader2 className="animate-spin text-brand" size={32} />
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center p-12">
            <h3 className="text-lg font-bold text-gray-900 mb-2">No tickets found</h3>
            <p className="text-gray-500 mb-6">You haven't booked any journeys yet.</p>
            <Link href="/" className="inline-block px-6 py-3 bg-brand text-white font-bold rounded-xl hover:bg-brand-light transition-colors">
              Book a Ticket
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-bold border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Booking ID</th>
                  <th className="px-6 py-4">Route & Date</th>
                  <th className="px-6 py-4">Operator</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {bookings.map((booking) => {
                  const trip = booking.tripId;
                  const isLive = trip?.status === "on_route";
                  return (
                    <tr key={booking._id} className={`hover:bg-gray-50/50 transition-colors ${isLive ? "bg-emerald-50/30" : ""}`}>
                      <td className="px-6 py-4 font-bold text-gray-900">{booking.bookingRef}</td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-900">{trip?.routeId?.from} → {trip?.routeId?.to}</div>
                        <div className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                          <Calendar size={10} /> {trip?.date} • {trip?.departureTime}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-700">
                        {trip?.vehicleId?.operatorId?.name || "Unknown Operator"}
                      </td>
                      <td className="px-6 py-4">
                        {isLive ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse mr-1.5" /> Live
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-brand/10 text-brand border border-brand/20">
                            {trip?.status || booking.status}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {isLive && (
                            <Link href={`/track/${trip._id}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg transition-colors text-xs shadow-sm">
                              <Navigation size={12} /> Track
                            </Link>
                          )}
                          {booking.qrCode && (
                            <button
                              onClick={() => setQrBooking(booking)}
                              className="p-2 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                              title="View QR Code"
                            >
                              <QrCode size={16} />
                            </button>
                          )}
                          <button 
                            onClick={() => handleDownload(booking)}
                            disabled={isDownloading}
                            className="p-2 text-gray-500 hover:text-brand hover:bg-brand/10 rounded-lg transition-colors disabled:opacity-50"
                            title="Download Ticket PDF"
                          >
                            <Download size={16} className={isDownloading && selectedBooking?._id === booking._id ? "animate-bounce text-brand" : ""} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Hidden Ticket Template for PDF Generation */}
      {selectedBooking && (
        <div 
          ref={ticketRef} 
          style={{ display: "none" }}
          className="w-[800px] p-8 bg-white text-gray-900"
        >
          <div className="border-2 border-brand rounded-3xl overflow-hidden shadow-2xl flex">
            {/* Left Side (Main Ticket) */}
            <div className="flex-1 p-8 border-r-2 border-dashed border-gray-300 relative bg-white">
              <div className="absolute top-0 right-0 w-6 h-6 bg-white border-b-2 border-l-2 border-brand rounded-bl-full translate-x-3 -translate-y-3"></div>
              <div className="absolute bottom-0 right-0 w-6 h-6 bg-white border-t-2 border-l-2 border-brand rounded-tl-full translate-x-3 translate-y-3"></div>
              
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h1 className="text-4xl font-extrabold text-brand tracking-tighter">SabariNepal</h1>
                  <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">Official E-Ticket</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-gray-900">{selectedBooking.bookingRef}</div>
                  <div className="text-sm font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded inline-block mt-2 uppercase">
                    {selectedBooking.paymentStatus} - Rs. {selectedBooking.totalAmount}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-6 mb-8">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">From</p>
                  <p className="text-xl font-bold text-gray-900">{selectedBooking.tripId?.routeId?.from}</p>
                </div>
                <div className="flex flex-col items-center justify-center">
                  <div className="w-full border-t-2 border-dashed border-gray-300 relative">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-brand">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19 6 17.6 6H3"/><path d="M22 12h-3"/><path d="M5 18H3"/></svg>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">To</p>
                  <p className="text-xl font-bold text-gray-900">{selectedBooking.tripId?.routeId?.to}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 bg-gray-50 p-6 rounded-2xl">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Date</p>
                  <p className="font-bold text-gray-900">{selectedBooking.tripId?.date}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Time</p>
                  <p className="font-bold text-gray-900">{selectedBooking.tripId?.departureTime}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Seat(s)</p>
                  <p className="font-bold text-brand text-lg">{selectedBooking.seats?.join(", ")}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Operator</p>
                  <p className="font-bold text-gray-900">{selectedBooking.tripId?.vehicleId?.operatorId?.name}</p>
                </div>
              </div>
            </div>

            {/* Right Side (Stub) */}
            <div className="w-64 bg-brand/5 p-8 flex flex-col justify-between border-l border-white relative">
              <div className="absolute top-0 left-0 w-6 h-6 bg-white border-b-2 border-r-2 border-brand rounded-br-full -translate-x-3 -translate-y-3"></div>
              <div className="absolute bottom-0 left-0 w-6 h-6 bg-white border-t-2 border-r-2 border-brand rounded-tr-full -translate-x-3 translate-y-3"></div>
              
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Passenger(s)</p>
                <p className="font-bold text-gray-900 mb-6">{selectedBooking.passengers?.map((p: any) => p.name).join(", ")}</p>
                
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Boarding</p>
                <p className="font-bold text-gray-900 mb-6">{selectedBooking.tripId?.routeId?.from}</p>
                
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Vehicle</p>
                <p className="font-bold text-gray-900">{selectedBooking.tripId?.vehicleId?.plateNo}</p>
              </div>

              {/* QR Code in ticket stub */}
              {selectedBooking.qrCode && (
                <div className="mt-6 flex justify-center">
                  <img src={selectedBooking.qrCode} alt="QR Code" className="w-28 h-28" />
                </div>
              )}

              <div className="mt-4 text-center">
                <div className="w-full h-12 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiPjxyZWN0IHdpZHRoPSIxIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMwMDAiIHg9IjAiIC8+PHJlY3Qgd2lkdGg9IjIiIGhlaWdodD0iMTAwJSIgZmlsbD0iIzAwMCIgeD0iMiIgLz48cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMDAwIiB4PSI2IiAvPjxyZWN0IHdpZHRoPSIxIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMwMDAiIHg9IjExIiAvPjxyZWN0IHdpZHRoPSIzIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMwMDAiIHg9IjE0IiAvPjxyZWN0IHdpZHRoPSIyIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMwMDAiIHg9IjE5IiAvPjxyZWN0IHdpZHRoPSIxIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMwMDAiIHg9IjIzIiAvPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMwMDAiIHg9IjI1IiAvPjxyZWN0IHdpZHRoPSIyIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMwMDAiIHg9IjMxIiAvPjxyZWN0IHdpZHRoPSIxIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMwMDAiIHg9IjM1IiAvPjxyZWN0IHdpZHRoPSIzIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMwMDAiIHg9IjM4IiAvPjwvc3ZnPg==')] bg-repeat-x opacity-80"></div>
                <p className="text-[10px] font-mono text-gray-500 mt-2">{selectedBooking.bookingRef}-{selectedBooking.seats?.join("")}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {qrBooking && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setQrBooking(null)}
        >
          <div
            className="bg-white rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900">Boarding QR Code</h3>
              <button
                onClick={() => setQrBooking(null)}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <div className="bg-gray-50 rounded-2xl p-6 mb-4">
              <img
                src={qrBooking.qrCode}
                alt={`QR for ${qrBooking.bookingRef}`}
                className="w-48 h-48 mx-auto"
              />
            </div>
            <p className="text-sm font-bold text-gray-900 mb-1">{qrBooking.bookingRef}</p>
            <p className="text-xs text-gray-500 mb-1">
              {qrBooking.tripId?.routeId?.from} → {qrBooking.tripId?.routeId?.to}
            </p>
            <p className="text-xs text-gray-400">
              Seat {qrBooking.seats?.join(", ")} · {qrBooking.tripId?.date}
            </p>
            <p className="text-xs text-gray-400 mt-3">Show this QR code to the driver for boarding</p>
          </div>
        </div>
      )}
    </div>
  );
}
