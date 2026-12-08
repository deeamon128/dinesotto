"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search } from "lucide-react";
import { MappedRestaurant } from "@/lib/supabase/mappers";
import { trackEvent } from "@/lib/analytics";

const AREAS = [
  "Covent Garden",
  "Notting Hill",
  "Soho",
  "Shoreditch",
  "South Kensington",
  "Camden",
  "Mayfair",
];

export type SearchRestaurant = Pick<
  MappedRestaurant,
  "name" | "slug" | "cuisine" | "area" | "noise"
>;

interface Props {
  restaurants: SearchRestaurant[];
}

// Lowercase and strip accents, so "cafe" matches "Café".
function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

// True if `query` appears at the start of a word in `text`.
function matchesWordStart(text: string, query: string) {
  let i = text.indexOf(query);
  while (i !== -1) {
    if (i === 0 || !/[a-z0-9]/.test(text[i - 1])) return true;
    i = text.indexOf(query, i + 1);
  }
  return false;
}

// 0 = name starts with query, 1 = a word in the name does,
// 2 = a word in area/cuisine does, null = no match.
function matchRank(r: SearchRestaurant, query: string): number | null {
  const name = normalize(r.name);
  if (name.startsWith(query)) return 0;
  if (matchesWordStart(name, query)) return 1;
  if (
    matchesWordStart(normalize(r.area), query) ||
    matchesWordStart(normalize(r.cuisine), query)
  )
    return 2;
  return null;
}

export default function Hero({ restaurants }: Props) {
  const [search, setSearch] = useState("");
  const [scrollY, setScrollY] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
      setShowDropdown(false);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const noiseOpacity = Math.max(0, 1 - scrollY / 400);

  // Names first, then area/cuisine; ties keep the score order from the server.
  const query = normalize(search.trim());
  const suggestions = query
    ? restaurants
        .map((r) => ({ r, rank: matchRank(r, query) }))
        .filter((m): m is { r: SearchRestaurant; rank: number } => m.rank !== null)
        .sort((a, b) => a.rank - b.rank)
        .slice(0, 5)
        .map((m) => m.r)
    : [];

  function handleSearch() {
    if (!search.trim()) return;
    trackEvent("search_performed", { query: search.trim() });
    setShowDropdown(false);
    router.push(`/explore?search=${encodeURIComponent(search.trim())}`);
  }

  function handleSelect(restaurant: SearchRestaurant) {
    trackEvent("search_result_clicked", { restaurant: restaurant.name });
    setShowDropdown(false);
    router.push(`/restaurant/${restaurant.slug}`);
  }

  return (
    <section className="relative min-h-[600px] md:min-h-screen flex items-center justify-center overflow-hidden bg-green-900">
      {/* Amber glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-amber/20 blur-[120px] z-0 pointer-events-none" />

      {/* Ripple rings */}
      <div className="absolute inset-0 overflow-hidden z-0 pointer-events-none">
        <svg
          className="absolute w-full h-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          {[0, 1.5, 3, 4.5].map((delay) => (
            <circle
              key={delay}
              cx="720"
              cy="450"
              r="80"
              fill="none"
              stroke="#4a6741"
              strokeWidth="0.8"
              opacity="0.5"
            >
              <animate
                attributeName="r"
                from="80"
                to="600"
                dur="6s"
                repeatCount="indefinite"
                begin={`${delay}s`}
              />
              <animate
                attributeName="opacity"
                from="0.5"
                to="0"
                dur="6s"
                repeatCount="indefinite"
                begin={`${delay}s`}
              />
            </circle>
          ))}
        </svg>
      </div>

      {/* Grain */}
      <div
        className="absolute inset-0 grain z-10 pointer-events-none transition-opacity duration-100"
        style={{ opacity: noiseOpacity * 0.6 }}
      />

      {/* Top vignette */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-green-900/80 to-transparent z-0 pointer-events-none" />

      {/* Content */}
      <div className="relative z-20 w-full max-w-3xl mx-auto px-8 text-center pt-24 sm:pt-20 pb-20">
        <p className="hidden sm:block font-sans text-[0.7rem] tracking-[0.25em] uppercase text-green-300/70 mb-6">
          London's quiet restaurant guide
        </p>

        <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-light italic text-green-100 leading-[1.1] mb-6 max-w-2xl mx-auto text-balance">
          Find restaurants where you can{" "}
          <span className="not-italic text-amber/90">actually talk.</span>
        </h1>
        <p className="font-sans font-light text-green-300/70 text-sm leading-relaxed mb-8 md:mb-12 max-w-lg mx-auto">
          So you can focus on the conversation, not the noise.
        </p>

        {/* Search bar */}
        <div ref={wrapperRef} className="relative max-w-lg mx-auto mb-8">
          <div className="flex items-stretch bg-ivory rounded overflow-hidden shadow-2xl">
            <div className="flex items-center px-4 gap-3 flex-1">
              <Search size={16} className="text-muted shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setShowDropdown(true);
                }}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                onFocus={() => search.length > 0 && setShowDropdown(true)}
                placeholder="Try 'Soho', or 'Italian'..."
                className="w-full bg-transparent text-charcoal placeholder:text-muted/50 text-sm py-4 focus:outline-none font-sans"
              />
            </div>
            <button
              onClick={handleSearch}
              className="bg-green-600 hover:bg-green-500 text-white px-6 text-sm font-sans font-medium tracking-wide transition-colors"
            >
              Search
            </button>
          </div>

          {/* Dropdown */}
          {showDropdown && suggestions.length > 0 && (
            <div
              className="fixed bg-ivory border border-warm-border rounded shadow-xl py-1 z-[9999]"
              style={{
                top: wrapperRef.current
                  ? wrapperRef.current.getBoundingClientRect().bottom + 4
                  : 0,
                left: wrapperRef.current
                  ? wrapperRef.current.getBoundingClientRect().left
                  : 0,
                width: wrapperRef.current
                  ? wrapperRef.current.getBoundingClientRect().width
                  : "auto",
              }}
            >
              {suggestions.map((r) => (
                <button
                  key={r.slug}
                  onClick={() => handleSelect(r)}
                  className="w-full text-left px-4 py-3 hover:bg-ivory-dark transition-colors border-b border-warm-border last:border-0 flex items-center justify-between"
                >
                  <div>
                    <p className="font-display text-sm font-medium text-green-800">
                      {r.name}
                    </p>
                    <p className="font-sans text-xs text-muted/60">
                      {r.cuisine} · {r.area}
                    </p>
                  </div>
                  <span
                    className={`font-sans text-[0.55rem] tracking-[0.1em] uppercase px-2 py-0.5 rounded-full ${
                      r.noise === "Library Quiet"
                        ? "bg-green-100 text-green-700"
                        : r.noise === "Pleasantly Quiet"
                          ? "bg-green-50 text-green-600"
                          : "bg-amber/10 text-amber"
                    }`}
                  >
                    {r.noise}
                  </span>
                </button>
              ))}
              {search.length > 0 && (
                <button
                  onClick={handleSearch}
                  className="w-full text-left px-4 py-3 font-sans text-xs text-muted/50 hover:text-green-600 hover:bg-ivory-dark transition-colors"
                >
                  Search all results for "{search}" →
                </button>
              )}
            </div>
          )}
        </div>

        {/* Area chips */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {AREAS.map((area) => (
            <Link
              key={area}
              href={`/explore?area=${encodeURIComponent(area)}`}
              onClick={() => trackEvent("area_chip_click", { area })}
              prefetch={false}
              className="font-sans text-[0.72rem] tracking-wide px-4 py-1.5 rounded-full border border-green-300/40 text-green-300/70 hover:border-green-300/50 hover:text-green-300/80 transition-all duration-200"
            >
              {area}
            </Link>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <button
        onClick={() =>
          document
            .getElementById("featured")
            ?.scrollIntoView({ behavior: "smooth" })
        }
        aria-label="Scroll to explore restaurants"
        className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 hidden sm:flex flex-col items-center gap-2 opacity-30 hover:opacity-60 transition-opacity duration-200 cursor-pointer"
      >
        <span className="font-sans text-[0.6rem] tracking-[0.2em] uppercase text-green-300">
          Scroll
        </span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          className="text-green-300 animate-bounce"
        >
          <path
            d="M2 5L8 11L14 5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </section>
  );
}
