import { response } from "@/lib/response";
import { APIResponse } from "@/types/api";
import { SignUpResponse } from "@/types/response";
import axios, { AxiosError } from "axios";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const baseUrl = process.env.ICHTAKA_BASE_API_URL;
    // const apiKey = process.env.ICHTAKA_API_KEY;
    const body = await request.json();

    const { data } = await axios.post<APIResponse<SignUpResponse>>(
      `${baseUrl}/auth/signup`,
      body,
      {
        headers: {
          "Content-Type": "application/json",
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
