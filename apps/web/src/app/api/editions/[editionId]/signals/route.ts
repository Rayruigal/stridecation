import { NextResponse } from "next/server";
import { signalBodySchema } from "@stridecation/shared";
import { auth } from "@/auth";
import { addSignal } from "@/lib/queries";

// POST /api/editions/[editionId]/signals — crowd signal. Phase 2 ships REGISTERED
// only (the "I registered" chip); PRICE_PAID/SOLD_OUT_SEEN arrive in Phase 3.5.
// Idempotent per (edition, user, kind). Auth required.
export async function POST(req: Request, { params }: { params: Promise<{ editionId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: "unauthorized", message: "Sign in to report" } }, { status: 401 });
  }
  const parsed = signalBodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "invalid_body", message: "Invalid signal" } }, { status: 400 });
  }
  if (parsed.data.kind !== "REGISTERED") {
    return NextResponse.json(
      { error: { code: "not_supported", message: "Only REGISTERED signals are supported until Phase 3.5" } },
      { status: 400 },
    );
  }
  const { editionId } = await params;
  const created = await addSignal(session.user.id, editionId, "REGISTERED");
  return NextResponse.json({ signal: { editionId, kind: "REGISTERED" } }, { status: created ? 201 : 200 });
}
