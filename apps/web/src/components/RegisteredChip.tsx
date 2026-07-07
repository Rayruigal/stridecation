"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

// One-tap "I registered ✓" crowd signal (Phase 2, pulled forward so signal
// history accrues from the first user). Idempotent; anonymous users route to
// sign-in. Frictionless — no nagging once registered.
export function RegisteredChip({
  editionId,
  slug,
  initialRegistered,
  isAuthed,
}: {
  editionId: string;
  slug: string;
  initialRegistered: boolean;
  isAuthed: boolean;
}) {
  const t = useTranslations("detail");
  const router = useRouter();
  const [registered, setRegistered] = useState(initialRegistered);
  const [, startTransition] = useTransition();

  async function report() {
    if (!isAuthed) {
      router.push(`/signin?callbackUrl=/races/${slug}`);
      return;
    }
    if (registered) return;
    setRegistered(true); // optimistic
    try {
      const res = await fetch(`/api/editions/${editionId}/signals`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind: "REGISTERED" }),
      });
      if (!res.ok) throw new Error(String(res.status));
      startTransition(() => router.refresh());
    } catch {
      setRegistered(false);
    }
  }

  return (
    <button
      type="button"
      onClick={report}
      disabled={registered}
      aria-pressed={registered}
      className={
        "font-data min-h-9 rounded-full border px-3.5 py-2 text-[12.5px] font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine " +
        (registered ? "border-pine bg-pineSoft text-pine" : "border-line bg-paper text-ink2")
      }
    >
      {registered ? `✓ ${t("registered")}` : t("iRegistered")}
    </button>
  );
}
