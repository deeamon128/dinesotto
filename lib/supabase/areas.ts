import { buildAreas, type Area } from "@/lib/areas";

// Reads the area list without cookies, so pages that only need areas (footer,
// sitemap, proxy) can stay static and cached for an hour.
export async function fetchAreas(): Promise<Area[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return [];

  try {
    const res = await fetch(`${url}/rest/v1/restaurants?select=area`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const rows = (await res.json()) as { area: string | null }[];
    return buildAreas(rows.map((r) => r.area));
  } catch {
    return [];
  }
}

export async function fetchAreaPages(): Promise<Area[]> {
  return (await fetchAreas()).filter((a) => a.hasPage);
}
