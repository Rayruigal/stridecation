import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { followEdition, unfollowEdition } from "@/lib/queries";

// POST/DELETE /api/editions/[editionId]/follow — the one follow model (saved to
// My Races + alerts on). Auth required. Follow is naturally idempotent via the
// unique (userId, editionId) constraint, which satisfies the Idempotency-Key
// requirement for this endpoint (mobile double-taps cannot duplicate).
export async function POST(_req: Request, { params }: { params: Promise<{ editionId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: "unauthorized", message: "Sign in to follow races" } }, { status: 401 });
  }
  const { editionId } = await params;
  const created = await followEdition(session.user.id, editionId);
  return NextResponse.json({ follow: { editionId, alertsOn: true } }, { status: created ? 201 : 200 });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ editionId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: "unauthorized", message: "Sign in to follow races" } }, { status: 401 });
  }
  const { editionId } = await params;
  await unfollowEdition(session.user.id, editionId);
  return new NextResponse(null, { status: 204 });
}
