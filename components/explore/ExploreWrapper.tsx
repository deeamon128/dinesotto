"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams, usePathname } from "next/navigation";
import FilterBar from "./FilterBar";
import ExploreLayout from "./ExploreLayout";
import ExploreHeader from "./ExploreHeader";
import { MappedRestaurant } from "@/lib/supabase/mappers";
import { areaSlug, type Area } from "@/lib/areas";

interface FilterOptions {
  areas: string[];
  cuisines: string[];
  occasions: string[];
}

interface Props {
  restaurants: MappedRestaurant[];
  filterOptions: FilterOptions;
  areas: Area[];
  // Set only on /quiet-restaurants/[area]: the area this page is about.
  pageArea?: { slug: string; name: string; intro?: string };
}

const AREA_PATH = "/quiet-restaurants/";

export default function ExploreWrapper({
  restaurants,
  filterOptions,
  areas,
  pageArea,
}: Props) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [activeNoise, setActiveNoise] = useState("all");
  const [activeCuisine, setActiveCuisine] = useState("");
  const [activeOccasion, setActiveOccasion] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [view, setView] = useState<"cards" | "map">("cards");
  const [isMobile, setIsMobile] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const areasBySlug = useMemo(
    () => new Map(areas.map((a) => [a.slug, a])),
    [areas],
  );

  // The selected area lives in the URL: /quiet-restaurants/soho or /explore?area=Vauxhall.
  // That keeps Back and Forward in sync, and lets the server render the filtered list.
  const activeSlug = pathname.startsWith(AREA_PATH)
    ? pathname.slice(AREA_PATH.length).split("/")[0]
    : areaSlug(searchParams.get("area") ?? "");
  const activeArea = activeSlug
    ? (areasBySlug.get(activeSlug)?.name ?? searchParams.get("area") ?? "")
    : "";

  // Updates the address without a reload. Areas with a page get their own URL;
  // small areas stay on /explore with ?area=, and clearing goes back to /explore.
  function setActiveArea(name: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("area");
    const area = name ? areasBySlug.get(areaSlug(name)) : undefined;
    let path = "/explore";
    if (area?.hasPage) path = `${AREA_PATH}${area.slug}`;
    else if (name) params.set("area", area?.name ?? name);
    const query = params.toString();
    const url = query ? `${path}?${query}` : path;
    if (url !== `${window.location.pathname}${window.location.search}`) {
      window.history.pushState(null, "", url);
    }
  }

  useEffect(() => {
    const filter = searchParams.get("filter");
    const search = searchParams.get("search");

    if (filter === "verified") setVerifiedOnly(true);
    if (search) setSearchQuery(decodeURIComponent(search));
  }, [searchParams]);

  useEffect(() => {
    const check = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  function clearArea() {
    setActiveArea("");
  }

  const filtered = restaurants.filter((r) => {
    if (activeNoise === "library" && r.noise !== "Library Quiet") return false;
    if (activeNoise === "pleasant" && r.noise !== "Pleasantly Quiet")
      return false;
    if (activeNoise === "moderate" && r.noise !== "Moderate") return false;
    if (activeCuisine && r.cuisine !== activeCuisine) return false;
    if (activeOccasion && !r.occasions?.includes(activeOccasion)) return false;
    if (activeSlug && areaSlug(r.area) !== activeSlug) return false;
    if (verifiedOnly && !r.verified) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (
        !r.name.toLowerCase().includes(q) &&
        !r.area.toLowerCase().includes(q) &&
        !r.cuisine.toLowerCase().includes(q)
      )
        return false;
    }
    return true;
  });

  // The area heading and intro show only while this page's own area is selected.
  const showAreaHeader = pageArea && activeSlug === pageArea.slug;

  return (
    <>
      <ExploreHeader
        title={
          showAreaHeader
            ? `Quiet restaurants in ${pageArea.name}`
            : "Explore quiet restaurants"
        }
        intro={showAreaHeader ? pageArea.intro : undefined}
      />
      <FilterBar
        activeNoise={activeNoise}
        setActiveNoise={setActiveNoise}
        activeCuisine={activeCuisine}
        setActiveCuisine={setActiveCuisine}
        activeOccasion={activeOccasion}
        setActiveOccasion={setActiveOccasion}
        activeArea={activeArea}
        setActiveArea={setActiveArea}
        clearArea={clearArea}
        verifiedOnly={verifiedOnly}
        setVerifiedOnly={setVerifiedOnly}
        view={view}
        setView={setView}
        isMobile={isMobile}
        areas={filterOptions.areas}
        cuisines={filterOptions.cuisines}
        occasions={filterOptions.occasions}
      />
      <ExploreLayout
        restaurants={filtered}
        view={view}
        initialSearch={searchQuery}
      />
    </>
  );
}
