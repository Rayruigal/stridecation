import { NextResponse } from "next/server";
import { getRaceBySlug } from "@/lib/queries";

// GET /api/races/[slug] — race detail composite. 404 on unknown slug.
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const race = await getRaceBySlug(slug);
  if (!race) {
    return NextResponse.json(
      { error: { code: "not_found", message: "Race not found" } },
      { status: 404 },
    );
  }
  return NextResponse.json(race);
}
