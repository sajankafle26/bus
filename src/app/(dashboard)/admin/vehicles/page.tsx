"use client";

import { useState, useEffect, useCallback } from "react";
import { Bus, Search, Plus, Loader2, X, Check } from "lucide-react";

interface Vehicle {
  _id: string;
  operatorId: { name: string; email: string } | null;
  type: string;
  name: string;
  plateNo: string;
  totalSeats: number;
  seatLayout: string;
  amenities: string[];
  isActive: boolean;
  createdAt: string;
}

const vehicleTypes = ["bus", "sumo", "micro", "tempo", "hiace"];
const seatLayouts = ["2x2", "2x3", "1x1", "custom"];
const amenityOptions = ["wifi", "ac", "charging", "blanket", "water", "tv"];

export default function AdminVehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);

  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/vehicles");
      const data = await res.json();
      if (data.success) setVehicles(data.vehicles);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchVehicles(); }, [fetchVehicles]);

  const filtered = vehicles.filter((v) => {
    const term = search.toLowerCase();
    return (
      v.name.toLowerCase().includes(term) ||
      v.plateNo.toLowerCase().includes(term) ||
      v.type.toLowerCase().includes(term) ||
      v.operatorId?.name?.toLowerCase().includes(term)
    );
  });

  const typeColors: Record<string, string> = {
    bus: "bg-blue-100 text-blue-700",
    sumo: "bg-emerald-100 text-emerald-700",
    micro: "bg-purple-100 text-purple-700",
    tempo: "bg-amber-100 text-amber-700",
    hiace: "bg-gray-100 text-gray-700",
  };

  return (
    <div className="animate-fade-up">
      <div className="mb-8 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Vehicles</h1>
          <p className="text-sm font-medium text-gray-500">Manage all registered vehicles across operators.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-colors text-sm shadow-lg shadow-red-500/20"
        >
          <Plus size={16} /> Add Vehicle
        </button>
      </div>

      <div className="relative mb-6">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search by name, plate, type, or operator..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
        />
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="animate-spin text-red-500" size={32} />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-bold border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Vehicle</th>
                  <th className="px-6 py-4">Operator</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Seats</th>
                  <th className="px-6 py-4">Layout</th>
                  <th className="px-6 py-4">Amenities</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                      No vehicles found
                    </td>
                  </tr>
                ) : (
                  filtered.map((v) => (
                    <tr key={v._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-900">{v.name}</div>
                        <div className="text-xs text-gray-500 font-mono">{v.plateNo}</div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{v.operatorId?.name || "—"}</td>
                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${typeColors[v.type] || "bg-gray-100 text-gray-700"}`}>
                          {v.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-900">{v.totalSeats}</td>
                      <td className="px-6 py-4 text-gray-600 font-mono text-xs">{v.seatLayout}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {v.amenities?.map((a) => (
                            <span key={a} className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 uppercase">
                              {a}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase ${v.isActive ? "text-emerald-600" : "text-red-500"}`}>
                          {v.isActive ? <Check size={12} /> : <X size={12} />}
                          {v.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Vehicle Modal */}
      {showAddModal && (
        <AddVehicleModal onClose={() => setShowAddModal(false)} onAdded={fetchVehicles} />
      )}
    </div>
  );
}

function AddVehicleModal({ onClose, onAdded }: { onClose: () => void; onAdded: () => void }) {
  const [form, setForm] = useState({
    operatorId: "",
    type: "bus",
    name: "",
    plateNo: "",
    totalSeats: "",
    seatLayout: "2x2",
    amenities: [] as string[],
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleAmenity = (a: string) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(a)
        ? prev.amenities.filter((x) => x !== a)
        : [...prev.amenities, a],
    }));
  };

  const handleSubmit = async () => {
    if (!form.operatorId || !form.name || !form.plateNo || !form.totalSeats) {
      setError("Please fill all required fields");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        onAdded();
        onClose();
      } else {
        setError(data.error || "Failed to add vehicle");
      }
    } catch {
      setError("Failed to add vehicle");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-900">Add Vehicle</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-xl text-sm">{error}</div>
        )}

        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Operator ID *</label>
            <input
              type="text"
              value={form.operatorId}
              onChange={(e) => setForm({ ...form, operatorId: e.target.value })}
              className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
              placeholder="MongoDB ObjectId of operator"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Type *</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
              >
                {vehicleTypes.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Layout</label>
              <select
                value={form.seatLayout}
                onChange={(e) => setForm({ ...form, seatLayout: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
              >
                {seatLayouts.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
              placeholder="e.g. Deluxe Coach"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Plate No *</label>
              <input
                type="text"
                value={form.plateNo}
                onChange={(e) => setForm({ ...form, plateNo: e.target.value.toUpperCase() })}
                className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500 font-mono"
                placeholder="BA 1 KHA 1234"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Seats *</label>
              <input
                type="number"
                value={form.totalSeats}
                onChange={(e) => setForm({ ...form, totalSeats: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
                placeholder="35"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Amenities</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {amenityOptions.map((a) => (
                <button
                  key={a}
                  onClick={() => toggleAmenity(a)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                    form.amenities.includes(a)
                      ? "bg-red-50 text-red-600 border-red-200"
                      : "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100"
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-2.5 bg-gray-100 text-gray-700 font-bold rounded-xl text-sm hover:bg-gray-200 transition-colors">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="flex-1 py-2.5 bg-red-500 text-white font-bold rounded-xl text-sm hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
            {saving ? "Adding..." : "Add Vehicle"}
          </button>
        </div>
      </div>
    </div>
  );
}
