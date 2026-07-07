import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getMyRaces } from "@/lib/queries";

// GET /api/me/races — the signed-in user's followed races (API_SPEC). The My
// Races page renders via getMyRaces directly; this exposes the documented contract.
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: "unauthorized", message: "Sign in" } }, { status: 401 });
  }
  return NextResponse.json({ races: await getMyRaces(session.user.id) });
}
