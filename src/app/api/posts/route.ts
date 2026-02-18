import { getHeaders } from "@/lib/req-header";
import { response } from "@/lib/response";
import { APIResponse } from "@/types/api";
import { FeedResponse } from "@/types/post";
import axios, { AxiosError } from "axios";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const baseUrl = process.env.ICHTAKA_BASE_API_URL;
    const headers = await getHeaders();
    const page = searchParams.get("page") || 1;
    const limit = searchParams.get("limit") || 10;
    const pseudonym = searchParams.get("pseudonym");

    const { data } = await axios.get<APIResponse<FeedResponse>>(
      `${baseUrl}/posts`,
      {
        headers,
        params: {
          page,
          limit,
          pseudonym,
        },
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
