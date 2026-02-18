import { response } from "@/lib/response";
import { APIResponse } from "@/types/api";
import { CheckUsernameResponse } from "@/types/response";
import axios, { AxiosError } from "axios";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const baseUrl = process.env.ICHTAKA_BASE_API_URL;
    // const apiKey = process.env.ICHTAKA_API_KEY;
    const { searchParams } = new URL(request.url);
    const pseudonym = searchParams.get("pseudonym");
    if (!pseudonym) {
      return response({
        message: "Pseudonym is required",
        code: 400,
        error: "Pseudonym is required",
      });
    }

    const { data } = await axios.get<APIResponse<CheckUsernameResponse>>(
      `${baseUrl}/auth/check-username`,
      {
        params: {
          pseudonym,
        },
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
