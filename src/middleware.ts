import { NextResponse, type NextRequest } from "next/server";

/** Româna nu are prefix în adresă; engleza și rusa stau la /en și /ru. */
export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const [, first] = url.pathname.split("/");
  if (first === "ro") {
    url.pathname = url.pathname.slice(3) || "/";
    return NextResponse.redirect(url);
  }
  const locale = first === "en" || first === "ru" ? first : "ro";
  const headers = new Headers(request.headers);
  headers.set("x-locale", locale);
  if (locale !== "ro") return NextResponse.next({ request: { headers } });
  url.pathname = `/ro${url.pathname === "/" ? "" : url.pathname}`;
  return NextResponse.rewrite(url, { request: { headers } });
}
export const config = { matcher: ["/((?!admin/|admin$|api/|_next/|media/|.*\\..*).*)"] };
