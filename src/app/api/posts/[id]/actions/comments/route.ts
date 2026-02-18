import { getHeaders } from "@/lib/req-header";
import { response } from "@/lib/response";
import { APIResponse } from "@/types/api";
import axios, { AxiosError } from "axios";
import { NextRequest } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!id) {
    return response({
      message: "Post ID is required",
      code: 400,
    });
  }
  try {
    const baseUrl = process.env.ICHTAKA_BASE_API_URL;
    const headers = await getHeaders();
    const body = await request.json();

    const { data } = await axios.post<APIResponse>(
      `${baseUrl}/posts/actions/${id}/comments`,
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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!id) {
    return response({
      message: "Post ID is required",
      code: 400,
    });
  }
  try {
    const baseUrl = process.env.ICHTAKA_BASE_API_URL;
    const headers = await getHeaders();

    const { data } = await axios.get<APIResponse>(
      `${baseUrl}/posts/actions/${id}/comments`,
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
