import { cookies } from "next/headers";
import { NextRequest } from "next/server";

export const ACCESS_COOKIE_NAME = "auth_token";
export const REFRESH_COOKIE_NAME = "refresh_token";
export async function setCookie(cookieName: string, token: string) {
  const cookieStore = await cookies();
  cookieStore.set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 4,
    path: "/",
  });
}

export async function getCookie(cookieName: string): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName)?.value;
  if (!token) return null;

  return token;
}

export function getCookieMiddleware(req: NextRequest) {
  const cookie = req.cookies.get(REFRESH_COOKIE_NAME)?.value;
  if (!cookie) return null;

  return cookie;
}

export async function deleteCookie(cookieName: string) {
  const cookieStore = await cookies();
  cookieStore.delete(cookieName);
}
