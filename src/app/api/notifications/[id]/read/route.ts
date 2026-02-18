import { response } from "@/lib/response";
import { APIResponse } from "@/types/api";
import axios, { AxiosError } from "axios";
import { NextRequest } from "next/server";
import { getHeaders } from "@/lib/req-header";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const baseUrl = process.env.ICHTAKA_BASE_API_URL;
    const headers = await getHeaders();
    const { id } = await params;

    const { data } = await axios.post<APIResponse<boolean>>(
      `${baseUrl}/notifications/${id}/read`,
      {},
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
