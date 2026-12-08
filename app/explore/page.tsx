export const metadata = {
  title: "Quiet Restaurants in London by Noise Level",
  description:
    "Find quiet restaurants in London: Soho, South Kensington and more. Filter by noise level, music volume and table spacing, rated by real diners.",
  alternates: { canonical: "/explore" },
};

import ExploreWrapper from "@/components/explore/ExploreWrapper";
import { getRestaurants, getFilterOptions } from "@/lib/supabase/queries";
import { fetchAreas } from "@/lib/supabase/areas";

export const revalidate = 3600;

export default async function ExplorePage() {
  const [restaurants, filterOptions, areas] = await Promise.all([
    getRestaurants(),
    getFilterOptions(),
    fetchAreas(),
  ]);

  return (
    <main>
      <div className="pt-16">
        <ExploreWrapper
          restaurants={restaurants}
          filterOptions={filterOptions}
          areas={areas}
        />
      </div>
    </main>
  );
}
