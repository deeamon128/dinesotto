import { MetadataRoute } from "next";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { fetchAreaPages } from "@/lib/supabase/areas";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("restaurants")
    .select("slug, updated_at");

  const restaurantPages = (data ?? []).map((r) => ({
    url: `https://www.dinesotto.com/restaurant/${r.slug}`,
    lastModified: new Date(r.updated_at),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const areaPages = (await fetchAreaPages()).map((a) => ({
    url: `https://www.dinesotto.com/quiet-restaurants/${a.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [
    {
      url: "https://www.dinesotto.com",
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 1,
    },
    {
      url: "https://www.dinesotto.com/explore",
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.9,
    },
    {
      url: "https://www.dinesotto.com/about",
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: "https://www.dinesotto.com/noise",
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: "https://www.dinesotto.com/rate",
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: "https://www.dinesotto.com/suggest",
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    ...areaPages,
    ...restaurantPages,
  ];
}