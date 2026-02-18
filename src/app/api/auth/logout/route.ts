import { getHeaders, getLogoutBody } from "@/lib/req-header";
import { response } from "@/lib/response";
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  deleteCookie,
  getCookie,
} from "@/lib/token";
import { APIResponse } from "@/types/api";
import axios, { AxiosError } from "axios";
import { NextRequest } from "next/server";

export async function POST(_request: NextRequest) {
  try {
    const refresh_token = await getCookie(REFRESH_COOKIE_NAME);
    if (!refresh_token) {
      return response({
        message: "Refresh token not found",
        code: 401,
        error: "Refresh token not found",
      });
    }
    const baseUrl = process.env.ICHTAKA_BASE_API_URL;
    const headers = await getHeaders();

    const { data } = await axios.post<APIResponse<null>>(
      `${baseUrl}/auth/logout`,
      { refresh_token },
      { headers },
    );

    // Clear cookies
    deleteCookie(ACCESS_COOKIE_NAME);
    deleteCookie(REFRESH_COOKIE_NAME);

    return response(data);
  } catch (error) {
    const data = (error as AxiosError<APIResponse>).response?.data;
    return response({
      message: data?.message || "An error occurred during logout",
      code: data?.code || 500,
      error: data?.error,
    });
  }
}
