export const SITE_NAME = "DineSotto";
export const SITE_URL = "https://www.dinesotto.com";

const SUFFIX = ` | ${SITE_NAME}`;
const MAX_TITLE = 60;

// Picks the first title that fits in about 60 characters once " | DineSotto" is added.
// Returns it without the suffix, because the root layout's title template adds it.
export function fitTitle(options: string[]): string {
  return (
    options.find((t) => t.length + SUFFIX.length <= MAX_TITLE) ??
    options[options.length - 1]
  );
}

// Full title, for places the template does not reach (Open Graph, Twitter).
export function withSiteName(title: string): string {
  return `${title}${SUFFIX}`;
}

const NOISE_WORDS: Record<string, string> = {
  library_quiet: "library quiet",
  pleasantly_quiet: "pleasantly quiet",
  moderate: "moderate",
  loud: "loud",
  very_loud: "very loud",
};

// Words that start with a vowel letter but a consonant sound take "a".
const A_EXCEPTIONS = /^(eu|uk|uni|uru|one)/i;

export function withArticle(word: string): string {
  const useAn = /^[aeiou]/i.test(word) && !A_EXCEPTIONS.test(word);
  return `${useAn ? "an" : "a"} ${word}`;
}

export function noiseInWords(level: string | null): string | null {
  return level ? (NOISE_WORDS[level] ?? null) : null;
}

const MAX_DESCRIPTION = 155;
const SHORT_SENTENCE = 80;

// Cuisines that are common nouns, written in lowercase mid sentence.
const GENERIC_CUISINES = new Set(["seafood", "steak", "vegan"]);

// First sentence of a text, without dashes, cut at a word boundary if too long.
// A very short first sentence takes the next ones too, then gets cut to fit.
function firstSentence(text: string, max: number): string {
  const sentences = text
    .trim()
    .replace(/\s*[–—]\s*|\s+-\s+/g, ", ")
    .split(/(?<=[.!?])\s+/);
  let sentence = sentences[0].trim();
  for (const next of sentences.slice(1)) {
    if (sentence.length >= SHORT_SENTENCE) break;
    sentence = `${sentence} ${next.trim()}`;
  }
  if (sentence.length <= max) return sentence;
  const cut = sentence.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:]$/, "")}…`;
}

interface DescribableRestaurant {
  name: string;
  cuisine: string;
  area: string;
  description: string | null;
  noiseLevel: string | null;
}

// Meta description for a restaurant page. Noise is given in words only, never as a score.
export function restaurantMetaDescription(r: DescribableRestaurant): string {
  const noise = noiseInWords(r.noiseLevel);
  const noiseSentence = noise ? `Noise level: ${noise}.` : "";

  if (r.description?.trim()) {
    const room = MAX_DESCRIPTION - (noiseSentence ? noiseSentence.length + 1 : 0);
    return [firstSentence(r.description, room), noiseSentence]
      .filter(Boolean)
      .join(" ");
  }

  const cuisine = GENERIC_CUISINES.has(r.cuisine.toLowerCase())
    ? r.cuisine.toLowerCase()
    : r.cuisine;
  const kind = cuisine ? withArticle(`${cuisine} restaurant`) : "a restaurant";
  const place = !r.area
    ? "London"
    : /london/i.test(r.area)
      ? r.area
      : `${r.area}, London`;
  const ending = noise
    ? `${noiseSentence} See when it's quietest on DineSotto.`
    : "Be the first to rate its noise level on DineSotto.";
  return `${r.name} is ${kind} in ${place}. ${ending}`;
}
