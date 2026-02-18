import { NextResponse } from "next/server";
import type { NextProxy } from "next/server";
import {
  ACCESS_COOKIE_NAME,
  getCookieMiddleware,
  REFRESH_COOKIE_NAME,
} from "./lib/token";
import { paths } from "./paths";

const proxy: NextProxy = async (req) => {
  const token = getCookieMiddleware(req);
  const { pathname } = req.nextUrl;

  const isAuthRoute = pathname.startsWith("/auth");
  if (token) {
    if (isAuthRoute) {
      return NextResponse.redirect(new URL(paths.app.home, req.url));
    }
    return NextResponse.next();
  }

  if (!isAuthRoute) {
    const loginUrl = new URL(paths.auth.login, req.url);
    const response = NextResponse.redirect(loginUrl);
    // Ensure any stale cookies are cleared on redirect if token is missing
    response.cookies.delete(ACCESS_COOKIE_NAME);
    response.cookies.delete(REFRESH_COOKIE_NAME);
    return response;
  }
  return NextResponse.next({ request: req });
};

export { proxy };

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
