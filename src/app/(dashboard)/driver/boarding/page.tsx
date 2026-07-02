"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  User,
  Search,
  Loader2,
  AlertCircle,
  Bus,
  QrCode,
  Undo2,
} from "lucide-react";

interface ManifestEntry {
  bookingRef: string;
  name: string;
  age: number;
  gender: string;
  seat: string;
  boardingPoint: string;
  droppingPoint: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  boarded: boolean;
  boardedAt: string | null;
}

interface TripInfo {
  _id: string;
  route: { from: string; to: string };
  vehicle: { name: string; plateNo: string; type: string; totalSeats: number };
  date: string;
  departureTime: string;
  status: string;
}

export default function DriverBoardingPage() {
  const searchParams = useSearchParams();
  const tripId = searchParams.get("tripId");

  const [manifest, setManifest] = useState<ManifestEntry[]>([]);
  const [tripInfo, setTripInfo] = useState<TripInfo | null>(null);
  const [stats, setStats] = useState({ totalPassengers: 0, boardedCount: 0, pendingCount: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [qrInput, setQrInput] = useState("");
  const [boardingSeat, setBoardingSeat] = useState<string | null>(null);

  useEffect(() => {
    if (!tripId) return;
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch(`/api/driver/manifest?tripId=${tripId}`);
        const data = await res.json();
        if (!cancelled && data.success) {
          setManifest(data.manifest);
          setTripInfo(data.trip);
          setStats(data.stats);
        } else if (!cancelled) {
          setError(data.error || "Failed to load manifest");
        }
      } catch {
        if (!cancelled) setError("Failed to load passenger manifest");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [tripId]);

  // Auto-refresh manifest every 10 seconds
  useEffect(() => {
    if (!tripId) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/driver/manifest?tripId=${tripId}`);
        const data = await res.json();
        if (data.success) {
          setManifest(data.manifest);
          setTripInfo(data.trip);
          setStats(data.stats);
        }
      } catch {
        // silent fail for background refresh
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [tripId]);

  const markBoarded = async (seat: string) => {
    if (!tripId) return;
    setBoardingSeat(seat);
    try {
      const res = await fetch("/api/driver/boarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId, seat }),
      });
      const data = await res.json();
      if (data.success) {
        // Update local state immediately
        setManifest((prev) =>
          prev.map((p) =>
            p.seat === seat ? { ...p, boarded: true, boardedAt: new Date().toISOString() } : p
          )
        );
        setStats((prev) => ({
          ...prev,
          boardedCount: prev.boardedCount + 1,
          pendingCount: prev.pendingCount - 1,
        }));
      }
    } catch {
      // silent
    } finally {
      setBoardingSeat(null);
    }
  };

  const undoBoarded = async (seat: string) => {
    if (!tripId) return;
    try {
      const res = await fetch("/api/driver/boarding", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId, seat }),
      });
      const data = await res.json();
      if (data.success) {
        setManifest((prev) =>
          prev.map((p) =>
            p.seat === seat ? { ...p, boarded: false, boardedAt: null } : p
          )
        );
        setStats((prev) => ({
          ...prev,
          boardedCount: prev.boardedCount - 1,
          pendingCount: prev.pendingCount + 1,
        }));
      }
    } catch {
      // silent
    }
  };

  const handleQrScan = async () => {
    if (!qrInput.trim()) return;
    if (!tripId) return;

    setBoardingSeat("qr");
    try {
      const res = await fetch("/api/driver/boarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId, bookingRef: qrInput.trim() }),
      });
      const data = await res.json();
      if (data.success && data.seat) {
        setManifest((prev) =>
          prev.map((p) =>
            p.seat === data.seat ? { ...p, boarded: true, boardedAt: new Date().toISOString() } : p
          )
        );
        setStats((prev) => ({
          ...prev,
          boardedCount: prev.boardedCount + 1,
          pendingCount: prev.pendingCount - 1,
        }));
        setQrInput("");
      } else {
        setError(data.error || "Booking not found");
        setTimeout(() => setError(null), 3000);
      }
    } catch {
      setError("Failed to process QR code");
      setTimeout(() => setError(null), 3000);
    } finally {
      setBoardingSeat(null);
    }
  };

  const filteredManifest = manifest.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.seat.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.bookingRef.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="animate-spin text-emerald-500 mx-auto mb-3" size={32} />
          <p className="text-sm text-gray-500 font-medium">Loading manifest...</p>
        </div>
      </div>
    );
  }

  if (!tripId) {
    return (
      <div className="text-center py-12">
        <Bus size={40} className="text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500 font-medium">No trip selected.</p>
        <a href="/driver" className="text-emerald-600 font-bold text-sm hover:underline mt-2 inline-block">
          Go to Dashboard
        </a>
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <div className="mb-6 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Passenger Boarding</h1>
          <p className="text-sm font-medium text-gray-500">
            {tripInfo?.route?.from} → {tripInfo?.route?.to} · {tripInfo?.departureTime}
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-emerald-600 font-bold">{stats.boardedCount} boarded</span>
          <span className="text-gray-300">/</span>
          <span className="text-gray-600 font-bold">{stats.totalPassengers} total</span>
        </div>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700">
          <AlertCircle size={16} className="shrink-0" />
          {error}
        </div>
      )}

      {/* Progress Bar */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-bold text-gray-700">Boarding Progress</span>
          <span className="font-extrabold text-emerald-600">
            {stats.totalPassengers > 0
              ? Math.round((stats.boardedCount / stats.totalPassengers) * 100)
              : 0}
            %
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-3 rounded-full transition-all duration-500"
            style={{
              width: `${stats.totalPassengers > 0 ? (stats.boardedCount / stats.totalPassengers) * 100 : 0}%`,
            }}
          />
        </div>
      </div>

      {/* QR Scan / Manual Entry */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
        <div className="flex items-center gap-3 mb-3">
          <QrCode size={18} className="text-emerald-600" />
          <h3 className="font-bold text-gray-900 text-sm">Scan QR / Enter Booking Ref</h3>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleQrScan()}
            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500 font-mono"
            placeholder="Scan QR or type booking ref (e.g. SN-20260624-XXXX)"
          />
          <button
            onClick={handleQrScan}
            disabled={!qrInput.trim() || boardingSeat === "qr"}
            className="px-5 py-2.5 bg-emerald-500 text-white font-bold text-sm rounded-xl hover:bg-emerald-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {boardingSeat === "qr" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              "Board"
            )}
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
          placeholder="Search by name, seat, or booking ref..."
        />
      </div>

      {/* Manifest Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
        {filteredManifest.map((passenger) => (
          <button
            key={passenger.seat}
            onClick={() =>
              passenger.boarded
                ? undoBoarded(passenger.seat)
                : markBoarded(passenger.seat)
            }
            disabled={boardingSeat === passenger.seat}
            className={`relative p-3 rounded-xl border-2 transition-all text-center group ${
              passenger.boarded
                ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                : "bg-white border-gray-200 text-gray-700 hover:border-emerald-300 hover:bg-emerald-50/50"
            } ${boardingSeat === passenger.seat ? "opacity-60" : ""}`}
          >
            {boardingSeat === passenger.seat ? (
              <Loader2 size={16} className="animate-spin mx-auto mb-1" />
            ) : passenger.boarded ? (
              <CheckCircle2 size={16} className="mx-auto mb-1 text-emerald-500" />
            ) : (
              <User size={16} className="mx-auto mb-1 text-gray-400 group-hover:text-emerald-500" />
            )}

            <div className="font-extrabold text-sm">{passenger.seat}</div>
            <div className="text-[10px] text-gray-500 truncate mt-0.5">{passenger.name}</div>

            {passenger.boarded && (
              <div className="absolute -top-1 -right-1">
                <Undo2
                  size={14}
                  className="text-gray-400 hover:text-red-500 bg-white rounded-full border border-gray-200 p-0.5"
                />
              </div>
            )}
          </button>
        ))}
      </div>

      {filteredManifest.length === 0 && (
        <div className="text-center py-8 text-gray-500 text-sm">
          No passengers found matching &quot;{searchTerm}&quot;
        </div>
      )}

      {/* Detailed List */}
      <div className="mt-8 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h3 className="font-bold text-gray-900 text-sm">Detailed Passenger List</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-bold border-b border-gray-100">
              <tr>
                <th className="px-4 py-3">Seat</th>
                <th className="px-4 py-3">Passenger</th>
                <th className="px-4 py-3">Boarding</th>
                <th className="px-4 py-3">Dropping</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredManifest.map((p) => (
                <tr
                  key={p.seat}
                  className={`transition-colors ${
                    p.boarded ? "bg-emerald-50/30" : "hover:bg-gray-50/50"
                  }`}
                >
                  <td className="px-4 py-3 font-extrabold text-gray-900">{p.seat}</td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-gray-900">{p.name}</div>
                    <div className="text-[10px] text-gray-400">{p.bookingRef}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-600 text-xs">{p.boardingPoint}</td>
                  <td className="px-4 py-3 text-gray-600 text-xs">{p.droppingPoint}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                        p.paymentMethod === "cash"
                          ? "bg-amber-50 text-amber-600"
                          : "bg-emerald-50 text-emerald-600"
                      }`}
                    >
                      {p.paymentMethod}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {p.boarded ? (
                      <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 size={12} /> Boarded
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-gray-400">Pending</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() =>
                        p.boarded ? undoBoarded(p.seat) : markBoarded(p.seat)
                      }
                      disabled={boardingSeat === p.seat}
                      className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-colors ${
                        p.boarded
                          ? "bg-red-50 text-red-600 hover:bg-red-100"
                          : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                      }`}
                    >
                      {p.boarded ? "Undo" : "Board"}
                    </button>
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
