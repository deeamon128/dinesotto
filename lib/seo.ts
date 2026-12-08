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
