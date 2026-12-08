import { notFound } from "next/navigation";
import ExploreWrapper from "@/components/explore/ExploreWrapper";
import { getRestaurants, getFilterOptions } from "@/lib/supabase/queries";
import { fetchAreas } from "@/lib/supabase/areas";
import { AREA_INTROS, areaSlug, type Area } from "@/lib/areas";
import { SITE_URL, withSiteName } from "@/lib/seo";
import type { MappedRestaurant } from "@/lib/supabase/mappers";

export const revalidate = 3600;

interface Props {
  params: Promise<{ area: string }>;
}

// Only areas with enough restaurants have a page; anything else is a 404.
async function findAreaPage(slug: string): Promise<Area | undefined> {
  return (await fetchAreas()).find((a) => a.slug === slug && a.hasPage);
}

const MAX_DESCRIPTION = 155;

// "Quiet restaurants in Soho, London, rated by noise level: A, B and C."
// Adds venue names while the description stays within about 155 characters.
function areaDescription(area: Area, restaurants: MappedRestaurant[]): string {
  const base = `Quiet restaurants in ${area.name}${/london/i.test(area.name) ? "" : ", London"}, rated by noise level, music and table spacing`;
  const names = restaurants
    .filter((r) => areaSlug(r.area) === area.slug)
    .map((r) => r.name);
  for (let n = names.length; n > 0; n--) {
    const shown = names.slice(0, n);
    const list =
      shown.length === 1
        ? shown[0]
        : `${shown.slice(0, -1).join(", ")} and ${shown[shown.length - 1]}`;
    const text = `${base}: ${list}.`;
    if (text.length <= MAX_DESCRIPTION) return text;
  }
  return `${base}.`;
}

export async function generateMetadata({ params }: Props) {
  const { area: slug } = await params;
  const area = await findAreaPage(slug);
  if (!area) return {};

  const restaurants = await getRestaurants();
  const title = `Quiet restaurants in ${area.name}`;
  const description = areaDescription(area, restaurants);
  const url = `${SITE_URL}/quiet-restaurants/${area.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title: withSiteName(title), description, url },
    twitter: { title: withSiteName(title), description },
  };
}

export default async function AreaPage({ params }: Props) {
  const { area: slug } = await params;
  const area = await findAreaPage(slug);
  if (!area) notFound();

  const [restaurants, filterOptions, areas] = await Promise.all([
    getRestaurants(),
    getFilterOptions(),
    fetchAreas(),
  ]);

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Explore",
        item: `${SITE_URL}/explore`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `Quiet restaurants in ${area.name}`,
        item: `${SITE_URL}/quiet-restaurants/${area.slug}`,
      },
    ],
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <div className="pt-16">
        <ExploreWrapper
          restaurants={restaurants}
          filterOptions={filterOptions}
          areas={areas}
          pageArea={{
            slug: area.slug,
            name: area.name,
            intro: AREA_INTROS[area.slug],
          }}
        />
      </div>
    </main>
  );
}
