"use client";

import { useEffect, useRef, useState } from "react";
import NepaliDate from "nepali-date-converter";
import { addDays, format } from "date-fns";
import { Calendar } from "lucide-react";

interface DatePickerProps {
  value: string;
  onChange: (date: string) => void;
}

const toDevanagari = (num: number) => {
  const nepaliNumbers = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  return num.toString().split('').map(n => nepaliNumbers[parseInt(n)]).join('');
};

export default function DatePicker({ value, onChange }: DatePickerProps) {
  const [dates, setDates] = useState<{
    date: Date;
    englishDate: string;
    dayName: string;
    adDay: string;
    adMonth: string;
    bsDay: string;
    bsMonth: string;
  }[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const hasInitialized = useRef(false);

  const BS_MONTH_NAMES_SHORT = ["बैश", "जेठ", "अषाढ", "श्रा", "भाद्र", "अश्व", "कार्", "मंसि", "पौष", "माघ", "फाल्", "चैत"];

  useEffect(() => {
    const today = new Date();
    const newDates = Array.from({ length: 30 }).map((_, i) => {
      const d = addDays(today, i);
      const nd = new NepaliDate(d);
      return {
        date: d,
        englishDate: format(d, "yyyy-MM-dd"),
        dayName: format(d, "EEE"),
        adDay: format(d, "d"),
        adMonth: format(d, "MMM"),
        bsDay: toDevanagari(nd.getDate()),
        bsMonth: BS_MONTH_NAMES_SHORT[nd.getMonth()],
      };
    });
    setDates(newDates);
  }, []);

  // Set default date in a separate effect so it doesn't fire before mount
  useEffect(() => {
    if (dates.length > 0 && !value && !hasInitialized.current) {
      hasInitialized.current = true;
      // Use setTimeout to defer the state update past the initial render
      setTimeout(() => {
        onChange(dates[0].englishDate);
      }, 0);
    }
  }, [dates, value, onChange]);

  const selectedEntry = dates.find(d => d.englishDate === value);

  return (
    <div className="flex items-center w-full md:w-auto md:contents mt-1.5 md:mt-0">
      {/* Selected Date Display */}
      <div className="order-2 md:order-none shrink-0 px-2 md:px-4 py-2 md:py-3 cursor-pointer transition-opacity rounded-xl relative z-10 md:min-w-[150px]">
        <div className="text-[10px] md:text-xs text-text-muted uppercase tracking-wide mb-0.5 md:mb-1 hidden md:block">Date</div>
        <div className="text-text-primary font-bold flex items-center gap-1 md:gap-2 whitespace-nowrap text-sm md:text-base">
          <Calendar className="w-4 h-4 text-text-muted shrink-0" />
          {selectedEntry ? (
            <span className="hidden md:flex flex-col leading-tight">
              <span className="text-xs font-bold text-text-primary">{selectedEntry.adDay} {selectedEntry.adMonth} AD</span>
              <span className="text-[10px] font-semibold text-brand">{selectedEntry.bsDay} {selectedEntry.bsMonth} BS</span>
            </span>
          ) : (
            <span className="hidden md:inline text-text-muted font-medium">Select date</span>
          )}
        </div>
      </div>

      {/* Horizontal Scrollable Date Strip */}
      <div
        ref={scrollRef}
        className="order-1 md:order-none flex-1 md:flex-none md:w-[280px] overflow-x-auto no-scrollbar scroll-smooth pl-1.5 md:pl-0 md:px-2 min-w-0"
      >
        <div className="flex gap-1.5 md:gap-1 w-max h-full items-center py-1">
          {dates.map((d) => {
            const isSelected = value === d.englishDate;
            return (
              <button
                key={d.englishDate}
                type="button"
                onClick={() => onChange(d.englishDate)}
                className={`shrink-0 flex flex-col items-center justify-center min-w-[48px] md:min-w-[54px] py-2 px-1.5 rounded-xl transition-all duration-200 ${
                  isSelected
                    ? "bg-gradient-to-br from-brand to-brand-light text-white shadow-lg shadow-brand/30 scale-105"
                    : "bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-text-secondary"
                }`}
              >
                {/* Day name */}
                <span className={`text-[9px] uppercase font-semibold tracking-wide ${isSelected ? "opacity-80" : "opacity-60"}`}>
                  {d.dayName}
                </span>
                {/* AD date */}
                <span className="text-sm font-extrabold leading-tight mt-0.5">
                  {d.adDay}
                </span>
                {/* AD month */}
                <span className={`text-[8px] font-semibold uppercase ${isSelected ? "text-white/70" : "text-text-muted"}`}>
                  {d.adMonth}
                </span>
                {/* Divider */}
                <div className={`w-full h-px my-1 ${isSelected ? "bg-white/20" : "bg-black/10 dark:bg-white/10"}`} />
                {/* BS day */}
                <span className={`text-[11px] font-bold leading-tight ${isSelected ? "text-white/90" : "text-brand"}`} style={{ fontFamily: "var(--font-devanagari, sans-serif)" }}>
                  {d.bsDay}
                </span>
                {/* BS month */}
                <span className={`text-[8px] font-semibold ${isSelected ? "text-white/60" : "text-text-muted"}`} style={{ fontFamily: "var(--font-devanagari, sans-serif)" }}>
                  {d.bsMonth}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
