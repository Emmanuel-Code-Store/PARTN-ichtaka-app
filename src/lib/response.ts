import { NextResponse } from "next/server";

export function response<T = unknown>({
  message,
  code,
  data,
  error = null,
}: {
  message: string;
  code: number;
  data?: T;
  error?: string | null;
}) {
  return NextResponse.json(
    {
      message,
      code,
      data,
      error,
    },
    {
      status: code,
    },
  );
}
