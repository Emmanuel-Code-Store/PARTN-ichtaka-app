import { getHeaders } from "@/lib/req-header";
import { response } from "@/lib/response";
import { APIResponse } from "@/types/api";
import { UserListResponse } from "@/types/user";
import axios, { AxiosError } from "axios";
import { NextRequest } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ pseudonym: string }> },
) {
  try {
    const baseUrl = process.env.ICHTAKA_BASE_API_URL;
    const headers = await getHeaders();
    const { pseudonym } = await params;

    const { data } = await axios.get<APIResponse<UserListResponse[]>>(
      `${baseUrl}/auth/${pseudonym}/following`,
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
