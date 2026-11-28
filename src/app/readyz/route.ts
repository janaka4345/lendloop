import { connection, NextResponse } from "next/server";
import { getRuntimeConfig } from "@/lib/runtime-config";

export async function GET(): Promise<NextResponse> {
  await connection();
  const result = getRuntimeConfig();

  if (!result.ok) {
    return NextResponse.json(
      {
        status: "not_ready",
        errors: result.errors,
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }

  return NextResponse.json(
    { status: "ready" },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
