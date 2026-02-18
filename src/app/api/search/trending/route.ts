import { response } from "@/lib/response";
import { APIResponse } from "@/types/api";
import { PostResponse } from "@/types/post";
import axios, { AxiosError } from "axios";
import { NextRequest } from "next/server";

export async function GET(_request: NextRequest) {
  try {
    const baseUrl = process.env.ICHTAKA_BASE_API_URL;

    const { data } = await axios.get<APIResponse<PostResponse[]>>(
      `${baseUrl}/search/trending`,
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
