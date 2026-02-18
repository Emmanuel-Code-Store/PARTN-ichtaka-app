import { response } from "@/lib/response";
import { getHeaders } from "@/lib/req-header";
import { APIResponse } from "@/types/api";
import { PostResponse } from "@/types/post";
import axios, { AxiosError } from "axios";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const baseUrl = process.env.ICHTAKA_BASE_API_URL;
    const headers = await getHeaders();
    const body = await request.json();

    const { data } = await axios.post<APIResponse<PostResponse>>(
      `${baseUrl}/posts`,
      body,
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
