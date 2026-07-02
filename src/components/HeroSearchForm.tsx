"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowUpDown } from "lucide-react";
import PlaceSearchInput from "./PlaceSearchInput";
import DatePicker from "./DatePicker";

export default function HeroSearchForm() {
  const router = useRouter();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!from || !to || !date) return;
    const params = new URLSearchParams({ from, to, date });
    router.push(`/search?${params.toString()}`);
  };

  const handleSwap = () => {
    const temp = from;
    setFrom(to);
    setTo(temp);
  };

  return (
    <div className="w-full">
      <div className="glass-panel p-2 rounded-2xl max-w-4xl mx-auto relative bg-white/70 dark:bg-bg-secondary/70 backdrop-blur-2xl border border-border-subtle shadow-xl shadow-brand/5">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row md:items-center relative">
          
          {/* From */}
          <PlaceSearchInput 
            placeholder="Search departure" 
            label="From"
            value={from} 
            onChange={setFrom} 
          />
          
          {/* Swap Button Desktop */}
          <div className="relative shrink-0 md:flex md:items-center">
            <div className="hidden md:flex items-center relative">
              <div className="w-px h-10 bg-border-subtle transition-opacity"></div>
              <button 
                type="button"
                onClick={handleSwap}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full border border-border-subtle bg-bg-secondary hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center z-20 transition-all shadow-sm" 
                title="Swap From and To"
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-text-muted transition-transform duration-300" />
              </button>
            </div>
            
            {/* Swap Button Mobile */}
            <div className="md:hidden relative flex items-center">
              <div className="flex-1 h-px bg-border-subtle mx-3 transition-opacity"></div>
              <button 
                type="button"
                onClick={handleSwap}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full border border-border-subtle bg-bg-secondary hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center z-20 transition-all shadow-sm"
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-text-muted transition-transform duration-300" />
              </button>
            </div>
          </div>
          
          {/* To */}
          <PlaceSearchInput 
            placeholder="Search destination" 
            label="To"
            value={to} 
            onChange={setTo} 
          />

          <div className="hidden md:block w-px h-10 bg-border-subtle shrink-0 transition-opacity"></div>
          <div className="md:hidden h-px bg-border-subtle mx-3 transition-opacity"></div>

          {/* Date Picker */}
          <DatePicker value={date} onChange={setDate} />

          {/* Search Button Desktop */}
          <button 
            type="submit"
            className="order-3 md:order-none bg-gradient-to-r from-brand to-brand-light p-3 md:p-4 rounded-xl hover:from-brand-light hover:to-brand transition-all shrink-0 relative z-10 hidden md:block shadow-lg shadow-brand/20 ml-2 md:ml-0"
          >
            <Search className="w-5 h-5 text-white" />
          </button>

          {/* Search Button Mobile */}
          <button 
            type="submit"
            className="md:hidden w-full mt-2 py-3.5 rounded-xl bg-gradient-to-r from-brand to-brand-light hover:from-brand-light hover:to-brand font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-brand/30 text-white"
          >
            <Search className="w-4 h-4 text-white" />
            Search Trips
          </button>
        </form>
      </div>
    </div>
  );
}
