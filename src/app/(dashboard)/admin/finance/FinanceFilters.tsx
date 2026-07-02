"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Filter } from "lucide-react";
import { useEffect, useState } from "react";

export default function FinanceFilters({ operators, vehicles }: { operators: any[], vehicles: any[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [operatorId, setOperatorId] = useState(searchParams.get("operatorId") || "");
  const [vehicleId, setVehicleId] = useState(searchParams.get("vehicleId") || "");
  const [timeRange, setTimeRange] = useState(searchParams.get("timeRange") || "all");

  const applyFilters = () => {
    const params = new URLSearchParams();
    if (operatorId) params.set("operatorId", operatorId);
    if (vehicleId) params.set("vehicleId", vehicleId);
    if (timeRange && timeRange !== "all") params.set("timeRange", timeRange);
    
    router.push(`?${params.toString()}`);
  };

  return (
    <div className="bg-[#1C1C1E] border border-white/10 rounded-2xl p-4 mb-8 flex flex-col md:flex-row gap-4 items-end shadow-xl">
      <div className="flex-1 w-full">
        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Time Range</label>
        <select 
          value={timeRange} 
          onChange={(e) => setTimeRange(e.target.value)}
          className="w-full bg-[#2C2C2E] border border-white/10 rounded-lg p-2.5 text-white focus:border-brand outline-none text-sm"
        >
          <option value="all">All Time</option>
          <option value="today">Today</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="year">This Year</option>
        </select>
      </div>
      
      <div className="flex-1 w-full">
        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Operator</label>
        <select 
          value={operatorId} 
          onChange={(e) => setOperatorId(e.target.value)}
          className="w-full bg-[#2C2C2E] border border-white/10 rounded-lg p-2.5 text-white focus:border-brand outline-none text-sm"
        >
          <option value="">All Operators</option>
          {operators.map(op => (
            <option key={op._id} value={op._id}>{op.name}</option>
          ))}
        </select>
      </div>

      <div className="flex-1 w-full">
        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Vehicle</label>
        <select 
          value={vehicleId} 
          onChange={(e) => setVehicleId(e.target.value)}
          className="w-full bg-[#2C2C2E] border border-white/10 rounded-lg p-2.5 text-white focus:border-brand outline-none text-sm"
        >
          <option value="">All Vehicles</option>
          {vehicles.map(v => (
            <option key={v._id} value={v._id}>{v.name} ({v.plateNo})</option>
          ))}
        </select>
      </div>

      <button 
        onClick={applyFilters}
        className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-brand hover:bg-brand-light text-white font-bold rounded-lg transition-colors text-sm h-[42px]"
      >
        <Filter size={16} /> Filter
      </button>
    </div>
  );
}
