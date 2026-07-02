"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRightLeft } from "lucide-react";
import PlaceSearchInput from "./PlaceSearchInput";
import DatePicker from "./DatePicker";

export default function SearchBarForm() {
  const router = useRouter();
  const [origin, setOrigin] = useState("Kathmandu");
  const [destination, setDestination] = useState("Pokhara");
  const [date, setDate] = useState("");

  const handleSwap = () => {
    const tmp = origin;
    setOrigin(destination);
    setDestination(tmp);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (origin) params.set("from", origin);
    if (destination) params.set("to", destination);
    if (date) params.set("date", date);
    router.push(`/search?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto_auto] gap-3 items-end">
      <div>
        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">
          Origin
        </label>
        <PlaceSearchInput
          placeholder="Leaving from..."
          value={origin}
          onChange={setOrigin}
          name="from"
        />
      </div>

      <div className="relative">
        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">
          Destination
        </label>
        <PlaceSearchInput
          placeholder="Going to..."
          value={destination}
          onChange={setDestination}
          name="to"
        />
        {/* Floating swap button */}
        <button
          type="button"
          onClick={handleSwap}
          className="hidden md:flex absolute -left-5 top-[calc(50%+4px)] z-10 w-8 h-8 items-center justify-center rounded-full bg-white border border-gray-200 text-gray-400 hover:bg-brand hover:text-white hover:border-brand shadow-sm hover:shadow-md transition-all duration-200 hover:rotate-180"
        >
          <ArrowRightLeft size={13} />
        </button>
      </div>

      <div className="min-w-0">
        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">
          Travel Date
        </label>
        <DatePicker value={date} onChange={setDate} />
      </div>

      <button
        type="submit"
        className="inline-flex items-center justify-center gap-2 h-[46px] px-6 bg-gradient-to-r from-brand to-brand-light text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-brand/25 active:scale-[0.98] transition-all duration-200 text-sm"
      >
        <Search size={16} />
        Search
      </button>
    </form>
  );
}
