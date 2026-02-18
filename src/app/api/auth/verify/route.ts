import { response } from "@/lib/response";
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  setCookie,
} from "@/lib/token";
import { APIResponse } from "@/types/api";
import { VerifyResponse } from "@/types/response";
import axios, { AxiosError } from "axios";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const baseUrl = process.env.ICHTAKA_BASE_API_URL;
    // const apiKey = process.env.ICHTAKA_API_KEY;
    const body = await request.json();

    const { data } = await axios.post<APIResponse<VerifyResponse>>(
      `${baseUrl}/auth/verify`,
      body,
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
    );
    if (data.data.access_token && data.data.refresh_token) {
      await setCookie(ACCESS_COOKIE_NAME, data.data.access_token);
      await setCookie(REFRESH_COOKIE_NAME, data.data.refresh_token);
    }
    return response(data);
  } catch (error) {
    const data = (error as AxiosError<APIResponse>).response?.data;
    return response({
      message: data?.message || "An error occurred",
      code: data?.code || 500,
      error: data?.error,
    });
  }
}
