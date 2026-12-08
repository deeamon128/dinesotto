import { NextResponse, type NextRequest } from "next/server";
import { areaSlug } from "@/lib/areas";
import { fetchAreaPages } from "@/lib/supabase/areas";

// Old links like /explore?area=Soho move permanently (301) to /quiet-restaurants/soho.
// Areas without their own page stay on /explore as a normal filter.
export async function proxy(request: NextRequest) {
  const area = request.nextUrl.searchParams.get("area");
  if (!area) return NextResponse.next();

  const slug = areaSlug(area);
  const pages = await fetchAreaPages();
  if (!pages.some((a) => a.slug === slug)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/quiet-restaurants/${slug}`;
  url.searchParams.delete("area");
  return NextResponse.redirect(url, 301);
}

export const config = {
  matcher: "/explore",
};
