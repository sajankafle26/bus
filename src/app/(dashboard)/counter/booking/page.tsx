"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  User,
  Phone,
  BusFront,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Clock,
  ArrowRight,
  Banknote,
} from "lucide-react";

interface TripData {
  _id: string;
  departureTime: string;
  arrivalTime: string;
  date: string;
  pricePerSeat: number;
  totalSeats: number;
  status: string;
  routeId: {
    from: string;
    to: string;
    stops: Array<{ city: string }>;
    estimatedMinutes: number;
  };
  vehicleId: {
    name: string;
    type: string;
    plateNo: string;
    totalSeats: number;
    seatLayout: string;
  };
  operatorId: { name: string };
}

interface SeatData {
  stopList: string[];
  occupiedSeats: string[];
  segmentPrice: number;
  fullPrice: number;
  totalSeats: number;
  seatLayout: string;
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
    for (let l = 1; l <= leftCount; l++) row.push(`${label}${l}`);
    for (let r = leftCount + 1; r <= seatsPerRow; r++) row.push(`${label}${r}`);
    rows.push(row);
  }
  return rows;
}

type Step = "select-trip" | "select-seats" | "passenger-info" | "confirmation";

export default function CounterBookingPage() {
  const [step, setStep] = useState<Step>("select-trip");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [trips, setTrips] = useState<TripData[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(true);

  const [selectedTrip, setSelectedTrip] = useState<TripData | null>(null);
  const [seatData, setSeatData] = useState<SeatData | null>(null);

  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [boardingPoint, setBoardingPoint] = useState("");
  const [droppingPoint, setDroppingPoint] = useState("");

  const [passengerName, setPassengerName] = useState("");
  const [passengerPhone, setPassengerPhone] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState<{
    bookingRef: string;
    passengers: Array<{ name: string; seat: string }>;
    seats: string[];
    totalAmount: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch trips for date
  useEffect(() => {
    async function fetchTrips() {
      setLoadingTrips(true);
      try {
        const res = await fetch(`/api/counter/trips?date=${date}`);
        const data = await res.json();
        if (data.success) setTrips(data.trips);
      } catch {
        setError("Failed to load trips");
      } finally {
        setLoadingTrips(false);
      }
    }
    fetchTrips();
  }, [date]);

  // Fetch seat data when trip selected
  const selectTrip = useCallback(async (trip: TripData) => {
    setSelectedTrip(trip);
    setBoardingPoint(trip.routeId.from);
    setDroppingPoint(trip.routeId.to);
    setSelectedSeats([]);
    setError(null);

    try {
      const from = encodeURIComponent(trip.routeId.from);
      const to = encodeURIComponent(trip.routeId.to);
      const res = await fetch(`/api/trips/${trip._id}/seats?boarding=${from}&dropping=${to}`);
      const data = await res.json();
      if (data.success) {
        setSeatData(data);
        setStep("select-seats");
      } else {
        setError(data.error || "Failed to load seats");
      }
    } catch {
      setError("Failed to load seat data");
    }
  }, []);

  const occupiedSet = useMemo(
    () => new Set(seatData?.occupiedSeats || []),
    [seatData?.occupiedSeats]
  );

  const seatRows = useMemo(
    () =>
      seatData
        ? generateSeatRows(seatData.totalSeats, seatData.seatLayout)
        : [],
    [seatData]
  );

  const toggleSeat = (seatId: string) => {
    if (occupiedSet.has(seatId)) return;
    setSelectedSeats((prev) =>
      prev.includes(seatId) ? prev.filter((s) => s !== seatId) : [...prev, seatId]
    );
  };

  const segmentPrice = seatData?.segmentPrice || selectedTrip?.pricePerSeat || 0;
  const totalPrice = selectedSeats.length * segmentPrice;

  const handleBooking = async () => {
    if (!selectedTrip || selectedSeats.length === 0 || !passengerName) {
      setError("Please fill in passenger name and select seats.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/counter/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tripId: selectedTrip._id,
          seats: selectedSeats,
          totalAmount: totalPrice,
          boardingPoint,
          droppingPoint,
          passengerName,
          passengerPhone,
          passengers: selectedSeats.map((seat) => ({
            name: passengerName,
            age: 25,
            gender: "male",
            seat,
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Booking failed");
        return;
      }

      setBookingResult(data.booking);
      setStep("confirmation");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Booking failed");
    } finally {
      setSubmitting(false);
    }
  };

  const resetBooking = () => {
    setStep("select-trip");
    setSelectedTrip(null);
    setSeatData(null);
    setSelectedSeats([]);
    setPassengerName("");
    setPassengerPhone("");
    setBookingResult(null);
    setError(null);
  };

  return (
    <div className="animate-fade-up">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Counter Booking</h1>
        <p className="text-sm font-medium text-gray-500">
          Quick booking for walk-in passengers. All bookings are cash.
        </p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-2 mb-8">
        {(["select-trip", "select-seats", "passenger-info", "confirmation"] as Step[]).map(
          (s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                  step === s
                    ? "bg-amber-500 text-white"
                    : i < ["select-trip", "select-seats", "passenger-info", "confirmation"].indexOf(step)
                    ? "bg-emerald-500 text-white"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {i < ["select-trip", "select-seats", "passenger-info", "confirmation"].indexOf(step) ? (
                  <CheckCircle2 size={16} />
                ) : (
                  i + 1
                )}
              </div>
              <span className="text-xs font-semibold text-gray-600 hidden sm:inline">
                {s === "select-trip"
                  ? "Select Trip"
                  : s === "select-seats"
                  ? "Select Seats"
                  : s === "passenger-info"
                  ? "Passenger"
                  : "Done"}
              </span>
              {i < 3 && <div className="w-8 h-px bg-gray-300" />}
            </div>
          )
        )}
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-2 p-4 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {/* STEP 1: Select Trip */}
      {step === "select-trip" && (
        <div>
          <div className="mb-6 flex items-center gap-3">
            <label className="text-sm font-bold text-gray-700">Date:</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-amber-500"
            />
          </div>

          {loadingTrips ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={24} className="animate-spin text-amber-500" />
            </div>
          ) : trips.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
              <BusFront size={40} className="text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No trips found for this date.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {trips.map((trip) => (
                <button
                  key={trip._id}
                  onClick={() => selectTrip(trip)}
                  className="text-left bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md hover:border-amber-200 transition-all group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="font-bold text-gray-900">
                        {trip.routeId.from} → {trip.routeId.to}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {trip.vehicleId?.plateNo} · {trip.vehicleId?.type}
                      </div>
                    </div>
                    <ArrowRight
                      size={16}
                      className="text-gray-400 group-hover:text-amber-500 group-hover:translate-x-1 transition-all mt-1"
                    />
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1.5 text-gray-600">
                      <Clock size={13} />
                      <span className="font-bold">{trip.departureTime}</span>
                    </div>
                    <div className="text-gray-400">→</div>
                    <div className="font-bold text-gray-600">{trip.arrivalTime}</div>
                    <div className="ml-auto font-extrabold text-amber-600">
                      Rs. {trip.pricePerSeat}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* STEP 2: Select Seats */}
      {step === "select-seats" && selectedTrip && seatData && (
        <div>
          <button
            onClick={() => setStep("select-trip")}
            className="text-sm text-amber-600 font-bold hover:underline mb-4"
          >
            ← Back to trips
          </button>

          <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="font-bold text-gray-900">
                  {selectedTrip.routeId.from} → {selectedTrip.routeId.to}
                </div>
                <div className="text-xs text-gray-500">
                  {selectedTrip.departureTime} · {selectedTrip.vehicleId?.plateNo}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-gray-400">Per seat</div>
                <div className="font-extrabold text-amber-600">Rs. {segmentPrice}</div>
              </div>
            </div>

            {/* Compact seat grid */}
            <div className="bg-gray-50 p-4 rounded-xl inline-block">
              <div className="flex gap-1 mb-3 border-b border-gray-200 pb-2">
                <div className="w-8 h-8 border border-dashed border-gray-300 rounded flex items-center justify-center text-[8px] text-gray-400">
                  Door
                </div>
                <div className="flex-1" />
                <div className="w-8 h-8 border border-gray-300 bg-white rounded flex items-center justify-center text-[8px] text-gray-400">
                  DRV
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {seatRows.map((row, rowIdx) => {
                  const leftSeats = row.slice(0, seatData.seatLayout === "2x3" ? 2 : seatData.seatLayout === "1x1" ? 1 : 2);
                  const rightSeats = row.slice(seatData.seatLayout === "2x3" ? 2 : seatData.seatLayout === "1x1" ? 1 : 2);

                  return (
                    <div key={rowIdx} className="flex gap-3 items-center">
                      <div className="flex gap-1">
                        {leftSeats.map((seat) => {
                          const isBooked = occupiedSet.has(seat);
                          const isSelected = selectedSeats.includes(seat);
                          return (
                            <button
                              key={seat}
                              onClick={() => toggleSeat(seat)}
                              disabled={isBooked}
                              className={`w-10 h-10 rounded-lg font-bold text-xs transition-all flex items-center justify-center ${
                                isBooked
                                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                  : isSelected
                                  ? "bg-amber-500 text-white shadow-md"
                                  : "bg-white border border-gray-200 text-gray-600 hover:border-amber-300 cursor-pointer"
                              }`}
                            >
                              {seat}
                            </button>
                          );
                        })}
                      </div>
                      <div className="w-4" />
                      <div className="flex gap-1">
                        {rightSeats.map((seat) => {
                          const isBooked = occupiedSet.has(seat);
                          const isSelected = selectedSeats.includes(seat);
                          return (
                            <button
                              key={seat}
                              onClick={() => toggleSeat(seat)}
                              disabled={isBooked}
                              className={`w-10 h-10 rounded-lg font-bold text-xs transition-all flex items-center justify-center ${
                                isBooked
                                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                  : isSelected
                                  ? "bg-amber-500 text-white shadow-md"
                                  : "bg-white border border-gray-200 text-gray-600 hover:border-amber-300 cursor-pointer"
                              }`}
                            >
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
          </div>

          {selectedSeats.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between animate-fade-up">
              <div>
                <span className="text-sm font-bold text-amber-800">
                  {selectedSeats.length} seat{selectedSeats.length > 1 ? "s" : ""} selected:
                </span>
                <span className="text-sm text-amber-700 ml-2">
                  {selectedSeats.join(", ")}
                </span>
              </div>
              <div className="text-right">
                <div className="text-xs text-amber-600">Total</div>
                <div className="font-extrabold text-amber-800">Rs. {totalPrice}</div>
              </div>
            </div>
          )}

          <button
            onClick={() => setStep("passenger-info")}
            disabled={selectedSeats.length === 0}
            className={`mt-6 w-full h-12 rounded-xl font-bold text-sm transition-all ${
              selectedSeats.length > 0
                ? "bg-amber-500 text-white hover:bg-amber-600"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            Continue to Passenger Info
          </button>
        </div>
      )}

      {/* STEP 3: Passenger Info */}
      {step === "passenger-info" && selectedTrip && (
        <div>
          <button
            onClick={() => setStep("select-seats")}
            className="text-sm text-amber-600 font-bold hover:underline mb-4"
          >
            ← Back to seats
          </button>

          <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6 max-w-lg">
            <h3 className="font-bold text-gray-900 mb-4">Passenger Details</h3>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Passenger Name *
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={passengerName}
                    onChange={(e) => setPassengerName(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500"
                    placeholder="e.g. Ram Bahadur"
                    autoFocus
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Phone (Optional)
                </label>
                <div className="relative">
                  <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    value={passengerPhone}
                    onChange={(e) => setPassengerPhone(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500"
                    placeholder="98XXXXXXXX"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6 max-w-lg">
            <div className="text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-500">Trip</span>
                <span className="font-bold">{selectedTrip.routeId.from} → {selectedTrip.routeId.to}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Time</span>
                <span className="font-bold">{selectedTrip.departureTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Seats</span>
                <span className="font-bold">{selectedSeats.join(", ")}</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-2">
                <span className="font-bold text-gray-700">Total (Cash)</span>
                <span className="font-extrabold text-lg text-amber-600">Rs. {totalPrice}</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleBooking}
            disabled={!passengerName || submitting}
            className={`w-full h-12 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
              passengerName && !submitting
                ? "bg-amber-500 text-white hover:bg-amber-600"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Processing...
              </>
            ) : (
              <>
                <Banknote size={16} /> Confirm Cash Booking — Rs. {totalPrice}
              </>
            )}
          </button>
        </div>
      )}

      {/* STEP 4: Confirmation */}
      {step === "confirmation" && bookingResult && (
        <div className="max-w-md mx-auto text-center animate-fade-up">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={32} className="text-emerald-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Booking Confirmed!</h2>
            <p className="text-gray-500 text-sm mb-1">Booking Reference</p>
            <p className="text-2xl font-extrabold text-amber-600 mb-4">{bookingResult.bookingRef}</p>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-left">
              <div className="text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-amber-700">Passenger</span>
                  <span className="font-bold text-amber-900">{bookingResult.passengers?.[0]?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-amber-700">Seats</span>
                  <span className="font-bold text-amber-900">{bookingResult.seats?.join(", ")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-amber-700">Amount</span>
                  <span className="font-extrabold text-amber-900">Rs. {bookingResult.totalAmount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-amber-700">Payment</span>
                  <span className="font-bold text-amber-900">CASH — Collect at counter</span>
                </div>
              </div>
            </div>

            <button
              onClick={resetBooking}
              className="w-full h-12 rounded-xl bg-amber-500 text-white font-bold text-sm hover:bg-amber-600 transition-all"
            >
              Book Another Ticket
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
