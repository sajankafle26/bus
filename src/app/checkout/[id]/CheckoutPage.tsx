"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  CreditCard,
  Wallet,
  ShieldCheck,
  BusFront,
  Info,
  CheckCircle2,
  Loader2,
  AlertCircle,
  MapPin,
  Clock,
  Calendar,
  Lock,
} from "lucide-react";

interface TripData {
  _id: string;
  departureTime: string;
  arrivalTime: string;
  date: string;
  pricePerSeat: number;
  totalSeats: number;
  status: string;
  amenities: string[];
  boardingPoint: string;
  droppingPoint: string;
  routeId: {
    from: string;
    to: string;
    stops: Array<{ city: string; distanceKm: number; durationMin: number }>;
    distanceKm: number;
    estimatedMinutes: number;
  };
  vehicleId: {
    name: string;
    type: string;
    plateNo: string;
    totalSeats: number;
    seatLayout: string;
    amenities: string[];
  };
  operatorId: {
    name: string;
    avatar?: string;
  };
}

interface SeatData {
  stopList: string[];
  occupiedSeats: string[];
  segmentPrice: number;
  fullPrice: number;
  totalSeats: number;
  seatLayout: string;
}

interface PassengerInfo {
  name: string;
  age: string;
  gender: "male" | "female" | "other";
  seat: string;
}

function generateSeatRows(totalSeats: number, layout: string): string[][] {
  const rows: string[][] = [];
  let leftCount: number;
  let rightCount: number;

  switch (layout) {
    case "2x3":
      leftCount = 2;
      rightCount = 3;
      break;
    case "1x1":
      leftCount = 1;
      rightCount = 1;
      break;
    case "2x2":
    default:
      leftCount = 2;
      rightCount = 2;
      break;
  }

  const seatsPerRow = leftCount + rightCount;
  const rowCount = Math.ceil(totalSeats / seatsPerRow);
  const rowLabels = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  for (let i = 0; i < rowCount; i++) {
    const label = rowLabels[i] || `${i + 1}`;
    const row: string[] = [];

    for (let l = 1; l <= leftCount; l++) {
      row.push(`${label}${l}`);
    }
    for (let r = leftCount + 1; r <= seatsPerRow; r++) {
      row.push(`${label}${r}`);
    }
    rows.push(row);
  }

  return rows;
}

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();

  const tripId = params.id as string;
  const boarding = searchParams.get("boarding") || "";
  const dropping = searchParams.get("dropping") || "";

  const [trip, setTrip] = useState<TripData | null>(null);
  const [seatData, setSeatData] = useState<SeatData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [passengerName, setPassengerName] = useState("");
  const [passengerPhone, setPassengerPhone] = useState("");
  const [passengerEmail, setPassengerEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"esewa" | "khalti" | "cash">("esewa");

  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  // Seat lock state
  const [lockExpiry, setLockExpiry] = useState<number | null>(null);
  const [lockRemaining, setLockRemaining] = useState<number>(0);
  const [lockingSeats, setLockingSeats] = useState(false);
  const lockExpiryRef = useRef<number | null>(null);
  const selectedSeatsRef = useRef<string[]>([]);

  // Keep ref in sync
  useEffect(() => {
    selectedSeatsRef.current = selectedSeats;
  }, [selectedSeats]);

  useEffect(() => {
    if (!tripId) return;

    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        const [tripRes, seatRes] = await Promise.all([
          fetch(`/api/trips/${tripId}`),
          fetch(
            `/api/trips/${tripId}/seats?boarding=${encodeURIComponent(boarding)}&dropping=${encodeURIComponent(dropping)}`
          ),
        ]);

        const tripJson = await tripRes.json();
        const seatJson = await seatRes.json();

        if (!tripJson.success) {
          setError(tripJson.error || "Trip not found");
          return;
        }

        if (!seatJson.success) {
          setError(seatJson.error || "Could not load seat availability");
          return;
        }

        setTrip(tripJson.trip);
        setSeatData(seatJson);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to load trip data");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [tripId, boarding, dropping]);

  const seatRows = trip
    ? generateSeatRows(
        seatData?.totalSeats || trip.totalSeats,
        seatData?.seatLayout || trip.vehicleId?.seatLayout || "2x2"
      )
    : [];

  const occupiedSet = useMemo(
    () => new Set(seatData?.occupiedSeats || []),
    [seatData?.occupiedSeats]
  );

  // Lock countdown timer
  useEffect(() => {
    if (!lockExpiry) {
      // When lock is cleared, remaining is already set to 0 by the expiry logic
      return;
    }

    const expiry = lockExpiry;

    function tick() {
      const remaining = Math.max(0, expiry - Date.now());
      setLockRemaining(remaining);
      if (remaining <= 0) {
        setLockExpiry(null);
        setLockRemaining(0);
        lockExpiryRef.current = null;
        // Lock expired — clear selected seats that were locked
        setSelectedSeats((prev) => {
          if (prev.length === 0) return prev;
          return [];
        });
      }
    }

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [lockExpiry]);

  // Auto-extend locks every 3 minutes while user is on page
  useEffect(() => {
    if (!lockExpiry || selectedSeats.length === 0) return;

    const interval = setInterval(async () => {
      if (selectedSeatsRef.current.length === 0) return;
      try {
        const res = await fetch("/api/seats/lock", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tripId, seats: selectedSeatsRef.current }),
        });
        const data = await res.json();
        if (data.success && data.expiresAt) {
          setLockExpiry(data.expiresAt);
          lockExpiryRef.current = data.expiresAt;
        }
      } catch {
        // Silent fail — lock will expire naturally
      }
    }, 3 * 60 * 1000); // every 3 minutes

    return () => clearInterval(interval);
  }, [lockExpiry, tripId, selectedSeats.length]);

  // Unlock seats on unmount or navigation
  useEffect(() => {
    return () => {
      const seats = selectedSeatsRef.current;
      if (seats.length > 0 && tripId) {
        fetch("/api/seats/lock", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tripId, seats }),
          keepalive: true,
        }).catch(() => {});
      }
    };
  }, [tripId]);

  const lockSeatsOnServer = useCallback(
    async (seatsToLock: string[]) => {
      if (seatsToLock.length === 0) return true;

      setLockingSeats(true);
      try {
        const res = await fetch("/api/seats/lock", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tripId, seats: seatsToLock }),
        });
        const data = await res.json();

        if (!res.ok) {
          setBookingError(data.error || "Could not reserve seats. Please try again.");
          return false;
        }

        if (data.success) {
          setLockExpiry(data.expiresAt);
          lockExpiryRef.current = data.expiresAt;
          return true;
        }

        return false;
      } catch {
        setBookingError("Network error. Please check your connection.");
        return false;
      } finally {
        setLockingSeats(false);
      }
    },
    [tripId]
  );

  const unlockSeatsOnServer = useCallback(
    async (seatsToUnlock: string[]) => {
      if (seatsToUnlock.length === 0) return;
      try {
        await fetch("/api/seats/lock", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tripId, seats: seatsToUnlock }),
        });
      } catch {
        // Silent fail
      }
    },
    [tripId]
  );

  const toggleSeat = useCallback(
    async (seatId: string) => {
      if (occupiedSet.has(seatId)) return;

      setSelectedSeats((prev) => {
        const isCurrentlySelected = prev.includes(seatId);

        if (isCurrentlySelected) {
          // Deselecting — unlock on server
          unlockSeatsOnServer([seatId]);

          const next = prev.filter((s) => s !== seatId);
          if (next.length === 0) {
            setLockExpiry(null);
            setLockRemaining(0);
            lockExpiryRef.current = null;
          }
          return next;
        } else {
          // Selecting — lock on server (async)
          lockSeatsOnServer([seatId]).then((ok) => {
            if (!ok) {
              // Lock failed — revert selection
              setSelectedSeats((p) => p.filter((s) => s !== seatId));
            }
          });
          return [...prev, seatId];
        }
      });
    },
    [occupiedSet, lockSeatsOnServer, unlockSeatsOnServer]
  );

  const segmentPrice = seatData?.segmentPrice || trip?.pricePerSeat || 0;
  const totalPrice = selectedSeats.length * segmentPrice;

  const handleBooking = async () => {
    if (selectedSeats.length === 0 || !passengerName || !passengerPhone) {
      setBookingError("Please fill in all required fields and select at least one seat.");
      return;
    }

    // Check lock hasn't expired
    if (lockExpiry && Date.now() > lockExpiry) {
      setBookingError("Your seat reservation has expired. Please re-select your seats.");
      setSelectedSeats([]);
      setLockExpiry(null);
      setLockRemaining(0);
      return;
    }

    try {
      setSubmitting(true);
      setBookingError(null);

      const passengers: PassengerInfo[] = selectedSeats.map((seat) => ({
        name: passengerName,
        age: "25",
        gender: "male" as const,
        seat,
      }));

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tripId,
          passengers,
          seats: selectedSeats,
          totalAmount: totalPrice,
          paymentMethod,
          boardingPoint: boarding,
          droppingPoint: dropping,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setBookingError(data.error || "Booking failed. Please try again.");
        return;
      }

      const bookingId = data.booking?._id;

      // For online payments, redirect to payment gateway
      if ((paymentMethod === "esewa" || paymentMethod === "khalti") && bookingId) {
        try {
          const payRes = await fetch("/api/payment/init", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ bookingId, method: paymentMethod }),
          });
          const payData = await payRes.json();

          if (payData.success && payData.gatewayUrl) {
            // For eSewa, we need to POST form fields to the gateway
            if (payData.method === "esewa" && payData.formFields) {
              const form = document.createElement("form");
              form.method = "POST";
              form.action = payData.gatewayUrl;
              for (const [key, value] of Object.entries(payData.formFields)) {
                const input = document.createElement("input");
                input.type = "hidden";
                input.name = key;
                input.value = String(value);
                form.appendChild(input);
              }
              document.body.appendChild(form);
              form.submit();
              return;
            }

            // For Khalti, redirect directly to payment URL
            window.location.href = payData.gatewayUrl;
            return;
          }
        } catch {
          // If payment init fails, still show success (booking was created)
          console.error("Payment gateway redirect failed");
        }
      }

      // Cash booking: show success directly
      setLockExpiry(null);
      setLockRemaining(0);
      lockExpiryRef.current = null;
      setBookingSuccess(data.booking.bookingRef);

      setTimeout(() => {
        router.push("/passenger");
      }, 3000);
    } catch (err: unknown) {
      setBookingError(err instanceof Error ? err.message : "An error occurred during booking.");
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="bg-gray-50 min-h-[calc(100vh-68px)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={32} className="animate-spin text-brand" />
          <p className="text-gray-500 font-medium text-sm">Loading trip details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-50 min-h-[calc(100vh-68px)] flex items-center justify-center">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 max-w-md text-center">
          <AlertCircle size={40} className="text-red-400 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-gray-900 mb-2">Something went wrong</h2>
          <p className="text-gray-500 text-sm mb-6">{error}</p>
          <Link
            href="/search"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand text-white rounded-xl font-semibold text-sm hover:shadow-lg transition-all"
          >
            <ArrowLeft size={16} /> Back to Search
          </Link>
        </div>
      </div>
    );
  }

  if (bookingSuccess) {
    return (
      <div className="bg-gray-50 min-h-[calc(100vh-68px)] flex items-center justify-center">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 max-w-md text-center animate-fade-up">
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={32} className="text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Booking Confirmed!</h2>
          <p className="text-gray-500 text-sm mb-2">Your booking reference:</p>
          <p className="text-2xl font-extrabold text-brand mb-4">{bookingSuccess}</p>
          <p className="text-xs text-gray-400">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!trip || !seatData) return null;

  const seatLayout = seatData.seatLayout || trip.vehicleId?.seatLayout || "2x2";

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-68px)] py-8 relative">
      <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-brand/5 to-transparent pointer-events-none" />
      <div className="absolute top-0 right-0 w-1/3 h-96 bg-brand-accent/5 blur-[100px] pointer-events-none" />

      <div className="container max-w-6xl mx-auto px-4 relative z-10">
        <Link
          href="/search"
          className="inline-flex items-center gap-2 text-gray-500 hover:text-brand font-medium transition-colors mb-6 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />{" "}
          Back to Search Results
        </Link>

        {/* Lock Timer Banner */}
        {lockRemaining > 0 && selectedSeats.length > 0 && (
          <div className="mb-4 flex items-center justify-between bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 animate-fade-up">
            <div className="flex items-center gap-2 text-amber-700">
              <Lock size={16} />
              <span className="text-sm font-semibold">
                Seats reserved for you
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-amber-800 font-mono">
                {formatTime(lockRemaining)}
              </span>
              <span className="text-xs text-amber-600">remaining</span>
            </div>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="w-full lg:w-2/3 flex flex-col gap-6">
            {/* Seat Selection */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8 animate-fade-up">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-50">
                <div className="w-10 h-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center shrink-0">
                  <BusFront size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Select Your Seats</h2>
                  <p className="text-xs text-gray-500 font-medium">
                    {seatData.totalSeats} total seats · {seatData.occupiedSeats.length} booked ·{" "}
                    {seatData.totalSeats - seatData.occupiedSeats.length} available
                  </p>
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-8 items-start">
                {/* Bus Layout */}
                <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 inline-block mx-auto md:mx-0 shadow-inner">
                  <div className="flex justify-between items-center mb-8 border-b-2 border-gray-200 pb-4">
                    <div className="w-12 h-12 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center text-xs font-bold text-gray-400">
                      Door
                    </div>
                    <div className="w-12 h-12 border border-gray-300 bg-white shadow-sm rounded-xl flex items-center justify-center text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                      Driver
                    </div>
                  </div>

                  <div className="flex flex-col gap-3.5">
                    {seatRows.map((row, rowIdx) => {
                      const leftSeats = row.slice(0, seatLayout === "2x3" ? 2 : seatLayout === "1x1" ? 1 : 2);
                      const rightSeats = row.slice(seatLayout === "2x3" ? 2 : seatLayout === "1x1" ? 1 : 2);

                      return (
                        <div key={rowIdx} className="flex gap-6 items-center">
                          {/* Left side */}
                          <div className="flex gap-2">
                            {leftSeats.map((seat) => {
                              const isBooked = occupiedSet.has(seat);
                              const isSelected = selectedSeats.includes(seat);

                              return (
                                <button
                                  key={seat}
                                  onClick={() => toggleSeat(seat)}
                                  disabled={isBooked || lockingSeats}
                                  className={`w-14 h-14 rounded-xl font-bold text-sm transition-all flex items-center justify-center border-b-4 relative overflow-hidden group
                                    ${
                                      isBooked
                                        ? "bg-gray-200 border-gray-300 text-gray-400 cursor-not-allowed"
                                        : isSelected
                                        ? "bg-gradient-to-b from-brand to-brand-dark border-brand-dark text-white shadow-md transform -translate-y-1"
                                        : "bg-white border-gray-200 text-gray-600 hover:border-brand/40 hover:bg-brand/5 hover:text-brand cursor-pointer shadow-sm hover:-translate-y-0.5"
                                    }`}
                                >
                                  {isSelected && (
                                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                                  )}
                                  {seat}
                                </button>
                              );
                            })}
                          </div>

                          {/* Aisle */}
                          <div className="w-6" />

                          {/* Right side */}
                          <div className="flex gap-2">
                            {rightSeats.map((seat) => {
                              const isBooked = occupiedSet.has(seat);
                              const isSelected = selectedSeats.includes(seat);

                              return (
                                <button
                                  key={seat}
                                  onClick={() => toggleSeat(seat)}
                                  disabled={isBooked || lockingSeats}
                                  className={`w-14 h-14 rounded-xl font-bold text-sm transition-all flex items-center justify-center border-b-4 relative overflow-hidden group
                                    ${
                                      isBooked
                                        ? "bg-gray-200 border-gray-300 text-gray-400 cursor-not-allowed"
                                        : isSelected
                                        ? "bg-gradient-to-b from-brand to-brand-dark border-brand-dark text-white shadow-md transform -translate-y-1"
                                        : "bg-white border-gray-200 text-gray-600 hover:border-brand/40 hover:bg-brand/5 hover:text-brand cursor-pointer shadow-sm hover:-translate-y-0.5"
                                    }`}
                                >
                                  {isSelected && (
                                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                                  )}
                                  {seat}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Legend & Info */}
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wider">
                    Legend
                  </h3>
                  <div className="flex flex-col gap-4 mb-8">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white border-2 border-gray-200 shadow-sm" />
                      <span className="text-sm font-medium text-gray-600">Available</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-b from-brand to-brand-dark shadow-md border-b-4 border-brand-dark transform -translate-y-1" />
                      <span className="text-sm font-bold text-gray-900">Selected</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gray-200 border-b-4 border-gray-300" />
                      <span className="text-sm font-medium text-gray-400">Booked</span>
                    </div>
                  </div>

                  {selectedSeats.length > 0 ? (
                    <div className="bg-brand/5 border border-brand/10 p-5 rounded-2xl animate-fade-up">
                      <h4 className="font-bold text-brand mb-3 flex items-center gap-2">
                        <CheckCircle2 size={16} /> Selected Seats
                      </h4>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {selectedSeats.map((seat) => (
                          <span
                            key={seat}
                            className="bg-brand text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm"
                          >
                            {seat}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center justify-between border-t border-brand/10 pt-3">
                        <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">
                          Subtotal
                        </span>
                        <span className="font-extrabold text-gray-900 text-lg">
                          Rs. {totalPrice}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-blue-50/80 border border-blue-100 p-5 rounded-2xl text-blue-800 text-sm flex items-start gap-3">
                      <Info size={18} className="shrink-0 mt-0.5 text-blue-500" />
                      <p className="leading-relaxed">
                        Please select at least one seat from the bus layout to continue with your
                        booking.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Passenger Details */}
            <div
              className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8 transition-all duration-300 animate-fade-up-delay-1 ${
                selectedSeats.length === 0
                  ? "opacity-40 grayscale-[0.5] pointer-events-none"
                  : ""
              }`}
            >
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-50">
                <div className="w-10 h-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center shrink-0">
                  <User size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Passenger Details</h2>
                  <p className="text-xs text-gray-500 font-medium">
                    Ticket will be sent to these details
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Full Name *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <User size={18} className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={passengerName}
                      onChange={(e) => setPassengerName(e.target.value)}
                      className="w-full pl-10 px-4 py-3 border border-gray-200 rounded-xl text-gray-900 bg-white hover:bg-gray-50 focus:bg-white focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all text-sm font-medium placeholder:font-normal placeholder:text-gray-400"
                      placeholder="e.g. Ram Bahadur"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Phone Number *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Phone size={18} className="text-gray-400" />
                    </div>
                    <input
                      type="tel"
                      value={passengerPhone}
                      onChange={(e) => setPassengerPhone(e.target.value)}
                      className="w-full pl-10 px-4 py-3 border border-gray-200 rounded-xl text-gray-900 bg-white hover:bg-gray-50 focus:bg-white focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all text-sm font-medium placeholder:font-normal placeholder:text-gray-400"
                      placeholder="98XXXXXXXX"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Email Address{" "}
                    <span className="text-gray-400 normal-case tracking-normal">(Optional)</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Mail size={18} className="text-gray-400" />
                    </div>
                    <input
                      type="email"
                      value={passengerEmail}
                      onChange={(e) => setPassengerEmail(e.target.value)}
                      className="w-full pl-10 px-4 py-3 border border-gray-200 rounded-xl text-gray-900 bg-white hover:bg-gray-50 focus:bg-white focus:border-brand focus:ring-2 focus:ring-brand/10 outline-none transition-all text-sm font-medium placeholder:font-normal placeholder:text-gray-400"
                      placeholder="For sending digital ticket"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div
              className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8 transition-all duration-300 animate-fade-up-delay-2 ${
                selectedSeats.length === 0
                  ? "opacity-40 grayscale-[0.5] pointer-events-none"
                  : ""
              }`}
            >
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-50">
                <div className="w-10 h-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center shrink-0">
                  <CreditCard size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Payment Method</h2>
                  <p className="text-xs text-gray-500 font-medium">
                    Select how you want to pay
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <label
                  className={`relative flex flex-col items-center justify-center p-5 border-2 rounded-xl cursor-pointer transition-all hover:shadow-md ${
                    paymentMethod === "esewa"
                      ? "border-emerald-500 bg-emerald-50/30"
                      : "border-gray-100 hover:border-emerald-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="esewa"
                    checked={paymentMethod === "esewa"}
                    onChange={() => setPaymentMethod("esewa")}
                    className="absolute top-3 right-3 accent-emerald-600 w-4 h-4"
                  />
                  <img
                    src="https://esewa.com.np/common/images/esewa_logo.png"
                    alt="eSewa"
                    className="h-7 mb-3 object-contain"
                  />
                  <span className="font-bold text-gray-900 text-sm">eSewa</span>
                </label>

                <label
                  className={`relative flex flex-col items-center justify-center p-5 border-2 rounded-xl cursor-pointer transition-all hover:shadow-md ${
                    paymentMethod === "khalti"
                      ? "border-purple-500 bg-purple-50/30"
                      : "border-gray-100 hover:border-purple-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="khalti"
                    checked={paymentMethod === "khalti"}
                    onChange={() => setPaymentMethod("khalti")}
                    className="absolute top-3 right-3 accent-purple-600 w-4 h-4"
                  />
                  <div className="h-7 mb-3 flex items-center justify-center font-black text-purple-700 text-xl tracking-tight">
                    KHALTI
                  </div>
                  <span className="font-bold text-gray-900 text-sm">Khalti</span>
                </label>

                <label
                  className={`relative flex flex-col items-center justify-center p-5 border-2 rounded-xl cursor-pointer transition-all hover:shadow-md ${
                    paymentMethod === "cash"
                      ? "border-gray-400 bg-gray-50"
                      : "border-gray-100 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="cash"
                    checked={paymentMethod === "cash"}
                    onChange={() => setPaymentMethod("cash")}
                    className="absolute top-3 right-3 w-4 h-4"
                  />
                  <Wallet
                    className="h-7 mb-3 text-gray-500 transition-colors"
                    size={28}
                  />
                  <span className="font-bold text-gray-900 text-sm">Pay at Counter</span>
                </label>
              </div>

              <div className="mt-6 flex items-start gap-3 p-4 bg-emerald-50/50 text-emerald-800 rounded-xl text-sm border border-emerald-100">
                <ShieldCheck size={18} className="shrink-0 mt-0.5 text-emerald-500" />
                <p className="leading-relaxed">
                  Paying via digital wallets like eSewa and Khalti guarantees your seat instantly.{" "}
                  <span className="font-semibold">Highly recommended.</span>
                </p>
              </div>
            </div>
          </div>

          {/* Booking Summary Sidebar */}
          <div className="w-full lg:w-1/3">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sticky top-[92px] animate-fade-up-delay-3">
              <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
                Booking Summary
              </h2>

              <div className="flex flex-col gap-4 mb-6">
                <div className="flex gap-4 items-center bg-gray-50 p-3 rounded-xl border border-gray-100">
                  <div className="w-12 h-12 rounded-lg bg-white border border-gray-200 shadow-sm overflow-hidden shrink-0 flex items-center justify-center">
                    <BusFront size={20} className="text-gray-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{trip.operatorId?.name || "Bus Operator"}</h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand bg-brand/10 px-1.5 py-0.5 rounded">
                        {trip.vehicleId?.type || "Bus"}
                      </span>
                      {trip.vehicleId?.name && (
                        <span className="text-[10px] text-gray-500">{trip.vehicleId.name}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500 font-medium flex items-center gap-1.5">
                      <MapPin size={13} /> Route
                    </span>
                    <span className="font-bold text-gray-900">
                      {boarding} → {dropping}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500 font-medium flex items-center gap-1.5">
                      <Calendar size={13} /> Date
                    </span>
                    <span className="font-bold text-gray-900">{trip.date}</span>
                  </div>

                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500 font-medium flex items-center gap-1.5">
                      <Clock size={13} /> Time
                    </span>
                    <span className="font-bold text-gray-900">{trip.departureTime}</span>
                  </div>

                  <div className="flex justify-between items-start text-sm pt-2">
                    <span className="text-gray-500 font-medium mt-0.5">Selected Seats</span>
                    <div className="flex flex-wrap justify-end gap-1.5 max-w-[60%]">
                      {selectedSeats.length > 0 ? (
                        selectedSeats.map((seat) => (
                          <span
                            key={seat}
                            className="bg-brand/10 text-brand font-bold text-xs px-2 py-0.5 rounded border border-brand/20"
                          >
                            {seat}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-400 italic">None</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-dashed border-gray-200 pt-5 mb-6">
                <div className="flex justify-between items-center text-sm mb-2.5">
                  <span className="text-gray-500 font-medium">
                    Ticket Price ({selectedSeats.length}x)
                  </span>
                  <span className="font-bold text-gray-900">Rs. {totalPrice}</span>
                </div>
                {seatData.segmentPrice !== seatData.fullPrice && (
                  <div className="flex justify-between items-center text-sm mb-2.5">
                    <span className="text-gray-400 font-medium text-xs">Segment price</span>
                    <span className="text-gray-400 font-medium text-xs">
                      Rs. {segmentPrice} / seat
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center text-sm mb-4">
                  <span className="text-gray-500 font-medium">Tax & Fees</span>
                  <span className="font-bold text-emerald-600">Free</span>
                </div>
                <div className="flex justify-between items-end p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="font-bold text-gray-700 text-sm mb-1">Total Amount</span>
                  <div className="text-right">
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest block mb-0.5">
                      NPR
                    </span>
                    <span className="font-extrabold text-2xl text-brand leading-none">
                      Rs. {totalPrice}
                    </span>
                  </div>
                </div>
              </div>

              {bookingError && (
                <div className="mb-4 flex items-start gap-2 p-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <p>{bookingError}</p>
                </div>
              )}

              <button
                onClick={handleBooking}
                disabled={selectedSeats.length === 0 || submitting || !passengerName || !passengerPhone || (lockRemaining > 0 && lockRemaining < 30000)}
                className={`w-full h-14 rounded-xl flex items-center justify-center gap-2 font-bold text-[15px] transition-all duration-200
                  ${
                    selectedSeats.length > 0 && !submitting && passengerName && passengerPhone && !(lockRemaining > 0 && lockRemaining < 30000)
                      ? "bg-gradient-to-r from-brand to-brand-light text-white hover:shadow-lg hover:shadow-brand/25 active:scale-[0.98]"
                      : "bg-gray-100 text-gray-400 cursor-not-allowed"
                  }`}
              >
                {submitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" /> Processing...
                  </>
                ) : lockRemaining > 0 && lockRemaining < 30000 ? (
                  "Lock expiring soon..."
                ) : (
                  <>
                    <ShieldCheck size={18} /> Pay & Book Now
                  </>
                )}
              </button>

              <p className="text-[11px] text-center text-gray-400 mt-4 leading-relaxed font-medium px-2">
                By proceeding, you agree to our{" "}
                <a href="#" className="text-brand hover:underline">
                  Terms & Conditions
                </a>{" "}
                and{" "}
                <a href="#" className="text-brand hover:underline">
                  Privacy Policy
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
