import { NextResponse } from "next/server";
import { racesQuerySchema } from "@stridecation/shared";
import { getRaces } from "@/lib/queries";

// GET /api/races — discovery list with composable filters + cursor pagination.
// See docs/API_SPEC.md. Typed error envelope: { error: { code, message } }.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = racesQuerySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "invalid_query", message: parsed.error.issues[0]?.message ?? "Invalid query" } },
      { status: 400 },
    );
  }
  const result = await getRaces(parsed.data);
  return NextResponse.json(result);
}
