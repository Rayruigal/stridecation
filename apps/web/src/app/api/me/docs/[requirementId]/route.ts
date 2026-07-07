import { NextResponse } from "next/server";
import { docStatusBodySchema } from "@stridecation/shared";
import { auth } from "@/auth";
import { setDocStatus } from "@/lib/queries";

// PATCH /api/me/docs/[requirementId] — toggle a document as done. Auth required.
export async function PATCH(req: Request, { params }: { params: Promise<{ requirementId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: "unauthorized", message: "Sign in to track documents" } }, { status: 401 });
  }
  const parsed = docStatusBodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "invalid_body", message: "Expected { done: boolean }" } }, { status: 400 });
  }
  const { requirementId } = await params;
  const result = await setDocStatus(session.user.id, requirementId, parsed.data.done);
  if (result === "not_found") {
    return NextResponse.json({ error: { code: "not_found", message: "Unknown document requirement" } }, { status: 404 });
  }
  if (result === "not_following") {
    return NextResponse.json(
      { error: { code: "not_following", message: "Follow this race to track its documents" } },
      { status: 403 },
    );
  }
  return NextResponse.json({ status: { requirementId, done: parsed.data.done } });
}
