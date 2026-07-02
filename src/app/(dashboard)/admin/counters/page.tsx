"use client";

import { useState, useEffect, useCallback } from "react";
import { Users, Plus, Loader2, X, Bus, Search } from "lucide-react";

interface Counter {
  _id: string;
  name: string;
  email: string;
  phone: string;
  operatorId: { _id: string; name: string } | null;
  vehicles: Array<{ name: string; plateNo: string; type: string; totalSeats: number }>;
  createdAt: string;
}

interface Operator {
  _id: string;
  name: string;
}

export default function AdminCountersPage() {
  const [counters, setCounters] = useState<Counter[]>([]);
  const [operators, setOperators] = useState<Operator[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);

  const fetchCounters = useCallback(async () => {
    setLoading(true);
    try {
      const [countersRes, operatorsRes] = await Promise.all([
        fetch("/api/admin/counters"),
        fetch("/api/admin/users"),
      ]);
      const countersData = await countersRes.json();
      const operatorsData = await operatorsRes.json();
      if (countersData.success) setCounters(countersData.counters);
      if (operatorsData.success) {
        setOperators(operatorsData.users.filter((u: { role: string }) => u.role === "operator"));
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCounters(); }, [fetchCounters]);

  const filtered = counters.filter((c) => {
    const term = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(term) ||
      c.email.toLowerCase().includes(term) ||
      c.operatorId?.name?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="animate-fade-up">
      <div className="mb-8 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Counter Agents</h1>
          <p className="text-sm font-medium text-gray-500">Manage counter agents and assign them to operators and vehicles.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-colors text-sm shadow-lg shadow-red-500/20"
        >
          <Plus size={16} /> Add Counter Agent
        </button>
      </div>

      <div className="relative mb-6">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search by name, email, or operator..."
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
                  <th className="px-6 py-4">Agent</th>
                  <th className="px-6 py-4">Operator</th>
                  <th className="px-6 py-4">Vehicles</th>
                  <th className="px-6 py-4">Phone</th>
                  <th className="px-6 py-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      No counter agents found
                    </td>
                  </tr>
                ) : (
                  filtered.map((c) => (
                    <tr key={c._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-900">{c.name}</div>
                        <div className="text-xs text-gray-500">{c.email}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-medium text-gray-700">
                          {c.operatorId?.name || "—"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {c.vehicles.length === 0 ? (
                            <span className="text-xs text-gray-400">All vehicles</span>
                          ) : (
                            c.vehicles.map((v) => (
                              <span key={v.plateNo} className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-100">
                                <Bus size={10} />
                                {v.plateNo}
                              </span>
                            ))
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{c.phone || "—"}</td>
                      <td className="px-6 py-4 text-xs text-gray-400">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showAddModal && (
        <AddCounterModal
          operators={operators}
          onClose={() => setShowAddModal(false)}
          onAdded={fetchCounters}
        />
      )}
    </div>
  );
}

function AddCounterModal({
  operators,
  onClose,
  onAdded,
}: {
  operators: Operator[];
  onClose: () => void;
  onAdded: () => void;
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "password123",
    phone: "",
    operatorId: "",
    vehiclePlateNo: "",
  });
  const [vehicles, setVehicles] = useState<Array<{ plateNo: string; name: string; type: string }>>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Fetch vehicles when operator changes
  useEffect(() => {
    if (!form.operatorId) {
      setVehicles([]);
      return;
    }
    fetch(`/api/admin/vehicles`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setVehicles(data.vehicles.filter((v: { operatorId: { _id: string } }) => v.operatorId?._id === form.operatorId));
        }
      })
      .catch(() => {});
  }, [form.operatorId]);

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.operatorId) {
      setError("Name, email, and operator are required");
      return;
    }
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/admin/counters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(data.message);
        setTimeout(() => {
          onAdded();
          onClose();
        }, 1000);
      } else {
        setError(data.error || "Failed to create counter agent");
      }
    } catch {
      setError("Failed to create counter agent");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-900">Add Counter Agent</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
        </div>

        {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-xl text-sm">{error}</div>}
        {success && <div className="mb-4 p-3 bg-emerald-50 text-emerald-700 rounded-xl text-sm">{success}</div>}

        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
              placeholder="Counter agent name"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
                placeholder="agent@email.com"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
                placeholder="98XXXXXXXX"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Password</label>
            <input
              type="text"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Assign to Operator *</label>
            <select
              value={form.operatorId}
              onChange={(e) => setForm({ ...form, operatorId: e.target.value, vehiclePlateNo: "" })}
              className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
            >
              <option value="">Select operator...</option>
              {operators.map((op) => (
                <option key={op._id} value={op._id}>{op.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Assign Vehicle (optional)</label>
            <select
              value={form.vehiclePlateNo}
              onChange={(e) => setForm({ ...form, vehiclePlateNo: e.target.value })}
              className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
              disabled={!form.operatorId}
            >
              <option value="">All vehicles (counter can sell any)</option>
              {vehicles.map((v) => (
                <option key={v.plateNo} value={v.plateNo}>{v.name} — {v.plateNo}</option>
              ))}
            </select>
            <p className="text-[10px] text-gray-400 mt-1">Leave blank to allow counter to sell tickets for any vehicle.</p>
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
            {saving ? "Creating..." : "Create Agent"}
          </button>
        </div>
      </div>
    </div>
  );
}
