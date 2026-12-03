import { connection, NextResponse } from "next/server";

export async function GET(): Promise<NextResponse> {
  await connection();
  return NextResponse.json(
    { status: "ok" },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
