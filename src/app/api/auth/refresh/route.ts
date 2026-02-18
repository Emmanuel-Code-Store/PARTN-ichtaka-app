import { response } from "@/lib/response";
import {
  ACCESS_COOKIE_NAME,
  deleteCookie,
  getCookie,
  REFRESH_COOKIE_NAME,
  setCookie,
} from "@/lib/token";
import { APIResponse } from "@/types/api";
import axios, { AxiosError } from "axios";
import { NextRequest } from "next/server";

export async function POST(_request: NextRequest) {
  try {
    const baseUrl = process.env.ICHTAKA_BASE_API_URL;
    const refresh_token = await getCookie(REFRESH_COOKIE_NAME);
    if (!refresh_token) {
      console.log("No refresh token found");
      return response({
        message: "No refresh token found",
        code: 401,
        error: "No refresh token found",
      });
    }

    const { data } = await axios.post<APIResponse<{ access_token: string }>>(
      `${baseUrl}/auth/refresh`,
      {
        refresh_token,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    if (data.data.access_token) {
      await setCookie(ACCESS_COOKIE_NAME, data.data.access_token);
    }

    return response(data);
  } catch (error) {
    await deleteCookie(REFRESH_COOKIE_NAME);
    await deleteCookie(ACCESS_COOKIE_NAME);
    const data = (error as AxiosError<APIResponse>).response?.data;
    console.log("Failed to refresh");
    return response({
      message: data?.message || "An error occurred",
      code: data?.code || 500,
      error: data?.error,
    });
  }
}
