"use client";

import { useState } from "react";
import { Loader2, Play, CheckCircle2, Bus } from "lucide-react";

interface Props {
  tripId: string;
  currentStatus: string;
  isPrimary: boolean;
  onStatusChange?: (newStatus: string) => void;
}

const statusConfig: Record<string, { next: string | null; label: string; icon: typeof Play; color: string }> = {
  scheduled: { next: "boarding", label: "Start Boarding", icon: Bus, color: "bg-amber-500 hover:bg-amber-600" },
  boarding: { next: "on_route", label: "Start Journey", icon: Play, color: "bg-blue-500 hover:bg-blue-600" },
  on_route: { next: "completed", label: "Complete Trip", icon: CheckCircle2, color: "bg-emerald-500 hover:bg-emerald-600" },
};

export default function DriverTripActions({ tripId, currentStatus, isPrimary, onStatusChange }: Props) {
  const [loading, setLoading] = useState(false);
  const config = statusConfig[currentStatus];

  if (!config || !config.next) return null;

  // Only primary driver can start journey or complete trip
  if ((config.next === "on_route" || config.next === "completed") && !isPrimary) return null;

  const handleStatusUpdate = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/driver/trip-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId, status: config.next }),
      });
      const data = await res.json();
      if (data.success) {
        onStatusChange?.(config.next!);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  const Icon = config.icon;

  return (
    <button
      onClick={handleStatusUpdate}
      disabled={loading}
      className={`flex items-center gap-2 px-4 py-2.5 text-white font-bold text-sm rounded-xl transition-colors disabled:opacity-50 ${config.color}`}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : <Icon size={16} />}
      {loading ? "Updating..." : config.label}
    </button>
  );
}
