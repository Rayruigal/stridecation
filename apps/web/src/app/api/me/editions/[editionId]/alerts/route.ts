import { NextResponse } from "next/server";
import { alertsPatchSchema } from "@stridecation/shared";
import { auth } from "@/auth";
import { setAlerts } from "@/lib/queries";

// PATCH /api/me/editions/[editionId]/alerts — toggle alerts on a followed edition
// (API_SPEC). Auth required; 404 if the user doesn't follow it.
export async function PATCH(req: Request, { params }: { params: Promise<{ editionId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: "unauthorized", message: "Sign in" } }, { status: 401 });
  }
  const parsed = alertsPatchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "invalid_body", message: "Expected { alertsOn: boolean }" } }, { status: 400 });
  }
  const { editionId } = await params;
  const ok = await setAlerts(session.user.id, editionId, parsed.data.alertsOn);
  if (!ok) {
    return NextResponse.json({ error: { code: "not_found", message: "You don't follow this race" } }, { status: 404 });
  }
  return NextResponse.json({ alertsOn: parsed.data.alertsOn });
}
