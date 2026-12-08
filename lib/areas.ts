// Areas: slugs, display names and intros for the /quiet-restaurants/[area] pages.
// Safe to import from client components (no server code here).

// An area gets its own page only with at least this many restaurants.
export const MIN_AREA_RESTAURANTS = 3;

export interface Area {
  slug: string;
  name: string;
  count: number;
  hasPage: boolean;
}

// "Earl's court", "Earl's Court" and " earls  court " all become "earls-court".
export function areaSlug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['‘’.]/g, "")
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const SMALL_WORDS = new Set(["of", "the", "and", "on", "upon", "in"]);

function titleCase(name: string): string {
  return name
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .map((word, i) =>
      i > 0 && SMALL_WORDS.has(word.toLowerCase())
        ? word.toLowerCase()
        : word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join(" ");
}

// Groups the raw area values from the restaurants table by slug.
// The display name is the most common spelling, properly capitalised.
export function buildAreas(values: (string | null)[]): Area[] {
  const groups = new Map<string, Map<string, number>>();
  for (const value of values) {
    if (!value?.trim()) continue;
    const slug = areaSlug(value);
    if (!slug) continue;
    const spellings = groups.get(slug) ?? new Map<string, number>();
    spellings.set(value, (spellings.get(value) ?? 0) + 1);
    groups.set(slug, spellings);
  }

  return [...groups.entries()]
    .map(([slug, spellings]) => {
      const count = [...spellings.values()].reduce((a, b) => a + b, 0);
      const mostCommon = [...spellings.entries()].sort((a, b) => b[1] - a[1])[0][0];
      return {
        slug,
        name: titleCase(mostCommon),
        count,
        hasPage: count >= MIN_AREA_RESTAURANTS,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function areaHref(area: Area): string {
  return area.hasPage
    ? `/quiet-restaurants/${area.slug}`
    : `/explore?area=${encodeURIComponent(area.name)}`;
}

// Intro paragraphs for area pages, keyed by slug.
// Drafted only from database facts (venue names, cuisines, noise levels) in December 2026.
// To review and rewrite. Areas without an intro simply show none.
export const AREA_INTROS: Record<string, string> = {
  bermondsey:
    "In Bermondsey, Flour & Grape (Italian) is rated moderate and José Tapas Bar (Spanish) is rated loud. Pique-Nique (French) has not been rated yet.",
  camden:
    "In Camden, Vegan Planet and Warung Nusantara (Indonesian) are rated pleasantly quiet. Anima e Cuore (Italian) and Great Nepalese have not been rated yet.",
  "city-of-london":
    "In the City of London, The Real Greek is rated pleasantly quiet. Angler (seafood), HAZ St Paul's (Mediterranean) and Restaurant St. Barts (British) have not been rated yet.",
  "covent-garden":
    "In Covent Garden, Keep Chaating (Indian), Lahpet West End (Burmese), The White Swan (British) and Vyta Restaurant and Cocktail Bar (Italian) are rated pleasantly quiet. Brother Marcus and Dishoom Covent Garden are rated loud.",
  "earls-court":
    "In Earl's Court, Kappa (Japanese) and Pippins (British) are rated pleasantly quiet, while Lutong Pinoy (Filipino) is rated loud.",
  islington:
    "In Islington, Kanada-Ya (Japanese) and Tofu Vegan are rated pleasantly quiet. Llerena Ibérico Tapas Bar, Sessions Arts Club, Tbilisi Restaurant and Yeshi Ethiopian Cuisine have not been rated yet.",
  "kings-cross":
    "In King's Cross, The Hansom and The Yellow Bittern (both British) are rated pleasantly quiet, while Bubala King's Cross (Middle Eastern) is rated loud.",
  mayfair:
    "In Mayfair, Bacchanalia Mayfair (Mediterranean) is rated moderate and Sheesh (Turkish) is rated loud. Sketch has not been rated yet.",
  soho:
    "In Soho, The Devonshire Soho (British) is rated pleasantly quiet. Mele e Pere (Italian) and The Delhi Brasserie (Indian) have not been rated yet.",
  "south-kensington":
    "In South Kensington, Margaux (French) and Shoty (Georgian) are rated pleasantly quiet, and Mama Pho (Vietnamese) is rated moderate.",
};
