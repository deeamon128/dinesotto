export const metadata = {
  title: "Quiet Restaurants in London by Noise Level",
  description:
    "Find quiet restaurants in London: Soho, South Kensington and more. Filter by noise level, music volume and table spacing, rated by real diners.",
  alternates: { canonical: "/explore" },
};

import ExploreWrapper from "@/components/explore/ExploreWrapper";
import { getRestaurants, getFilterOptions } from "@/lib/supabase/queries";

export const revalidate = 3600;

export default async function ExplorePage() {
  const [restaurants, filterOptions] = await Promise.all([
    getRestaurants(),
    getFilterOptions(),
  ]);

  return (
    <main>
      <div className="pt-16">
        <div className="bg-ivory border-b border-warm-border px-8 py-8">
          <div className="max-w-5xl mx-auto">
            <p className="font-sans text-[0.65rem] tracking-[0.2em] uppercase text-amber mb-2">
              London
            </p>
            <h1 className="font-display text-4xl font-light italic text-green-700">
              Explore quiet restaurants
            </h1>
          </div>
        </div>
        <ExploreWrapper
          restaurants={restaurants}
          filterOptions={filterOptions}
        />
      </div>
    </main>
  );
}
