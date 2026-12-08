import Hero from "@/components/home/Hero";
import CommunityNudgeBar from "@/components/home/CommunityNudgeBar";
import TrustBar from "@/components/home/TrustBar";
import FeaturedRestaurants from "@/components/home/FeaturedRestaurants";
import HowItWorks from "@/components/home/HowItWorks";
import CTABand from "@/components/home/CTABand";
import { getRestaurants } from "@/lib/supabase/queries";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { fetchAreaPages } from "@/lib/supabase/areas";
import { areaHref } from "@/lib/areas";

export const metadata = {
  alternates: { canonical: "/" },
};

export const revalidate = 3600;

export default async function Home() {
  const supabase = await createServerSupabaseClient();

  const allFeaturedPool = await getRestaurants({ featured: true });
  const weekNum = Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000));
  const featured = [0, 1, 2].map(
    (i) => allFeaturedPool[(weekNum + i + 3) % allFeaturedPool.length],
  );

  const [
    allRestaurants,
    topRated,
    { count: totalRestaurants },
    { count: verifiedCount },
    { count: ratingsCount },
    areaPages,
  ] = await Promise.all([
    getRestaurants(),
    getRestaurants({ orderBy: "created_at", limit: 3 }),
    supabase.from("restaurants").select("*", { count: "exact", head: true }),
    supabase
      .from("restaurants")
      .select("*", { count: "exact", head: true })
      .eq("verified", true),
    supabase
      .from("ratings")
      .select("*", { count: "exact", head: true })
      .eq("status", "approved"),
    fetchAreaPages(),
  ]);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/logo.png`,
        sameAs: [
          "https://www.instagram.com/dinesottouk/",
          "https://www.threads.com/@dinesottouk",
        ],
      },
    ],
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <Hero
        restaurants={allRestaurants.map(({ name, slug, cuisine, area, noise }) => ({
          name,
          slug,
          cuisine,
          area,
          noise,
        }))}
        areaLinks={areaPages.map((a) => ({ name: a.name, href: areaHref(a) }))}
      />
      <TrustBar
        totalRestaurants={totalRestaurants ?? 0}
        verifiedCount={verifiedCount ?? 0}
        ratingsCount={ratingsCount ?? 0}
      />
      <FeaturedRestaurants restaurants={featured} topRated={topRated} />
      <HowItWorks />
      <CTABand />
      <CommunityNudgeBar />
    </main>
  );
}
