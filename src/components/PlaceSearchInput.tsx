"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Search, MapPin } from "lucide-react";

const UNIQUE_PLACES = [
  "Kathmandu", "Pokhara", "Lalitpur (Patan)", "Bhaktapur", "Biratnagar",
  "Birgunj", "Dharan", "Bharatpur", "Janakpur", "Hetauda", "Butwal",
  "Siddharthanagar (Bhairahawa)", "Dhangadhi", "Nepalgunj", "Itahari",
  "Ghorahi", "Tulsipur", "Lahan", "Rajbiraj", "Lumbini", "Chitwan",
  "Kakarbhitta"
].sort();

type PlaceSearchInputProps = {
  placeholder?: string;
  label?: string;
  value?: string;
  onChange?: (value: string) => void;
  name?: string;
  className?: string;
};

export default function PlaceSearchInput({
  placeholder = "Search place...",
  label = "From",
  value: controlledValue,
  onChange,
  name,
  className = "",
}: PlaceSearchInputProps) {
  const [query, setQuery] = useState(controlledValue || "");
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (controlledValue !== undefined) {
      setQuery(controlledValue);
    }
  }, [controlledValue]);

  const cityAliases: Record<string, string> = {
    ktm: "Kathmandu",
    jak: "Janakpur",
    pkr: "Pokhara",
    brt: "Biratnagar",
    npz: "Nepalgunj",
    chi: "Chitwan"
  };

  const filteredPlaces = query.trim() === ""
    ? UNIQUE_PLACES
    : UNIQUE_PLACES.filter((place) => {
        const lowerPlace = place.toLowerCase();
        const lowerQuery = query.toLowerCase();
        
        // Match actual name
        if (lowerPlace.includes(lowerQuery)) return true;
        
        // Match aliases
        for (const [alias, fullName] of Object.entries(cityAliases)) {
          if (alias.includes(lowerQuery) && lowerPlace === fullName.toLowerCase()) {
            return true;
          }
        }
        
        return false;
      });

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectPlace = useCallback(
    (place: string) => {
      setQuery(place);
      setIsOpen(false);
      setHighlightedIndex(-1);
      onChange?.(place);
    },
    [onChange]
  );

  return (
    <div ref={containerRef} className={`flex-1 px-3 md:px-4 py-2.5 md:py-3 cursor-text transition-opacity rounded-xl relative z-10 min-w-0 hover:bg-black/5 dark:hover:bg-white/5 ${isOpen ? "bg-black/5 dark:bg-white/5" : ""} ${className}`} onClick={() => inputRef.current?.focus()}>
      {name && <input type="hidden" name={name} value={query} />}
      
      <div className="text-[10px] md:text-xs text-text-muted uppercase tracking-wide mb-0.5 md:mb-1">{label}</div>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          placeholder={placeholder}
          autoComplete="off"
          className="w-full text-sm md:text-base text-text-primary font-bold outline-none border-none ring-0 focus:ring-0 focus:outline-none placeholder:text-text-muted placeholder:font-medium pr-6 bg-transparent"
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setHighlightedIndex(-1);
            onChange?.(e.target.value);
          }}
          onFocus={() => setIsOpen(true)}
        />
        {query && (
          <button
            type="button"
            className="absolute right-0 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              setQuery("");
              setIsOpen(true);
              inputRef.current?.focus();
              onChange?.("");
            }}
          >
            ✕
          </button>
        )}
      </div>

      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute top-[calc(100%+8px)] left-0 right-0 md:min-w-[300px] bg-bg-primary border border-border-subtle rounded-xl shadow-2xl shadow-brand/10 z-50 max-h-[320px] overflow-y-auto animate-dropdown"
        >
          <div className="sticky top-0 bg-bg-primary/95 backdrop-blur-sm border-b border-border-subtle px-4 py-2.5 flex items-center gap-2">
            <Search size={14} className="text-text-muted" />
            <span className="text-xs font-medium text-text-muted">
              {query.trim() === ""
                ? `All places in Nepal · ${filteredPlaces.length} results`
                : `${filteredPlaces.length} result${filteredPlaces.length !== 1 ? "s" : ""} for "${query}"`}
            </span>
          </div>

          {filteredPlaces.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <div className="text-text-secondary text-sm mb-1">No places found</div>
            </div>
          ) : (
            <div className="py-1">
              {filteredPlaces.map((place, index) => {
                const isHighlighted = index === highlightedIndex;
                return (
                  <button
                    key={place}
                    type="button"
                    className={`w-full text-left px-4 py-2.5 flex items-center gap-3 transition-colors text-sm ${
                      isHighlighted ? "bg-brand/10 text-brand" : "text-text-secondary hover:bg-black/5 dark:hover:bg-white/5"
                    } ${query === place ? "font-bold text-brand" : "font-medium"}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      selectPlace(place);
                    }}
                    onMouseEnter={() => setHighlightedIndex(index)}
                  >
                    <MapPin size={16} className={`shrink-0 ${isHighlighted ? "text-brand" : "text-text-muted"}`} />
                    <span>{place}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
