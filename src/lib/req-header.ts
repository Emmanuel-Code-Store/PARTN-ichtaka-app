import { ACCESS_COOKIE_NAME, getCookie, REFRESH_COOKIE_NAME } from "./token";

export async function getHeaders() {
  const token = await getCookie(ACCESS_COOKIE_NAME);
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    "x-api-key": process.env.ICHTAKA_API_KEY,
  };
}

export async function getLogoutBody() {
  const refresh_token = await getCookie(REFRESH_COOKIE_NAME);
  const body = {
    refresh_token,
  };
  return body;
}
