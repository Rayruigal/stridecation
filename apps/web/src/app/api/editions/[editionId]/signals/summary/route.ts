import { NextResponse } from "next/server";
import { getSignalSummary } from "@/lib/queries";

// GET /api/editions/[editionId]/signals/summary — public social proof.
export async function GET(_req: Request, { params }: { params: Promise<{ editionId: string }> }) {
  const { editionId } = await params;
  return NextResponse.json(await getSignalSummary(editionId));
}
