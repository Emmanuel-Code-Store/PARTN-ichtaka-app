import { getCookie } from "@/lib/token";
import { response } from "@/lib/response";
import { APIResponse } from "@/types/api";
import { NotificationResponse } from "@/types/user";
import axios, { AxiosError } from "axios";
import { NextRequest } from "next/server";
import { getHeaders } from "@/lib/req-header";

export async function GET(request: NextRequest) {
  try {
    const baseUrl = process.env.ICHTAKA_BASE_API_URL;
    const headers = await getHeaders();

    const { data } = await axios.get<APIResponse<NotificationResponse[]>>(
      `${baseUrl}/notifications`,
      {
        headers,
      },
    );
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
