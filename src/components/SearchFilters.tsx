"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { Filter, Check } from "lucide-react";

export default function SearchFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hasMounted = useRef(false);

  // Initialize state from URL params (lowercase for consistent comparison)
  const [vehicleTypes, setVehicleTypes] = useState<string[]>(
    searchParams.get("vehicleTypes")?.split(",").filter(Boolean) || []
  );
  const [amenities, setAmenities] = useState<string[]>(
    searchParams.get("amenities")?.split(",").filter(Boolean) || []
  );

  // Update URL only when the user actually changes a filter (not on first mount)
  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    const params = new URLSearchParams(searchParams.toString());

    if (vehicleTypes.length > 0) {
      params.set("vehicleTypes", vehicleTypes.join(","));
    } else {
      params.delete("vehicleTypes");
    }

    if (amenities.length > 0) {
      params.set("amenities", amenities.join(","));
    } else {
      params.delete("amenities");
    }

    router.replace(`/search?${params.toString()}`);
  }, [vehicleTypes, amenities]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleVehicleType = (type: string) => {
    setVehicleTypes(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const toggleAmenity = (amenity: string) => {
    setAmenities(prev => 
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    );
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 sticky top-24">
      <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100">
        <Filter size={18} className="text-brand" />
        <h2 className="font-bold text-gray-900">Filters</h2>
      </div>

      <div className="mb-6">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Vehicle Type</h3>
        <div className="flex flex-col gap-2.5">
          {["Bus", "Sumo", "Micro", "Tempo"].map(type => {
            const val = type.toLowerCase();
            const checked = vehicleTypes.includes(val);
            return (
              <label key={type} className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={checked}
                  onChange={() => toggleVehicleType(val)}
                />
                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${checked ? 'bg-brand border-brand text-white' : 'border-gray-300 bg-white group-hover:border-brand'}`}>
                  {checked && <Check size={12} strokeWidth={3} />}
                </div>
                <span className="text-sm font-medium text-gray-700">{type}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Amenities</h3>
        <div className="flex flex-col gap-2.5">
          {["AC", "WiFi", "Charging", "Water", "Blanket"].map(amenity => {
            const val = amenity.toLowerCase();
            const checked = amenities.includes(val);
            return (
              <label key={amenity} className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={checked}
                  onChange={() => toggleAmenity(val)}
                />
                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${checked ? 'bg-brand border-brand text-white' : 'border-gray-300 bg-white group-hover:border-brand'}`}>
                  {checked && <Check size={12} strokeWidth={3} />}
                </div>
                <span className="text-sm font-medium text-gray-700">{amenity}</span>
              </label>
            );
          })}
        </div>
      </div>

      <button 
        onClick={() => { setVehicleTypes([]); setAmenities([]); }}
        className="w-full py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-600 font-semibold rounded-lg text-sm transition-colors"
      >
        Clear All Filters
      </button>
    </div>
  );
}
