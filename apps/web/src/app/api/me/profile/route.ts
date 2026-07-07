import { NextResponse } from "next/server";
import { profilePatchSchema } from "@stridecation/shared";
import { auth } from "@/auth";
import { getProfile, updateProfile } from "@/lib/queries";

// GET/PATCH /api/me/profile — home airport, locale, and GDPR alert-email consent.
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: "unauthorized", message: "Sign in" } }, { status: 401 });
  }
  return NextResponse.json({ profile: await getProfile(session.user.id) });
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: "unauthorized", message: "Sign in" } }, { status: 401 });
  }
  const parsed = profilePatchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "invalid_body", message: parsed.error.issues[0]?.message ?? "Invalid" } }, { status: 400 });
  }
  await updateProfile(session.user.id, parsed.data);
  return NextResponse.json({ profile: await getProfile(session.user.id) });
}
