"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { MyRaceDoc } from "@/lib/queries";
import { formatFullDate } from "@/lib/format";

// Per-race document checklist (My Races). Optimistic toggle → PATCH; persists
// across sessions. Deadlines are real dates (race date − dueDaysBeforeRace).
export function DocChecklist({ docs, timezone, code }: { docs: MyRaceDoc[]; timezone: string; code: string }) {
  const t = useTranslations("myRaces");
  const [done, setDone] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(docs.map((d) => [d.id, d.done])),
  );

  async function toggle(id: string) {
    const next = !done[id];
    setDone((s) => ({ ...s, [id]: next }));
    try {
      const res = await fetch(`/api/me/docs/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ done: next }),
      });
      if (!res.ok) throw new Error(String(res.status));
    } catch {
      setDone((s) => ({ ...s, [id]: !next })); // revert
    }
  }

  if (docs.length === 0) return null;
  const earliest = docs.reduce((min, d) => (d.dueDate < min ? d.dueDate : min), docs[0].dueDate);
  const doneCount = Object.values(done).filter(Boolean).length;
  const allDone = doneCount === docs.length;

  return (
    <div className="border-t border-line px-3.5 py-3">
      <div className="font-data mb-1.5 text-[12px] font-extrabold tracking-[0.12em] text-asphalt">
        {t("documentsTitle", { code, done: doneCount, total: docs.length })}
      </div>
      {docs.map((d) => (
        <button
          key={d.id}
          type="button"
          onClick={() => toggle(d.id)}
          aria-pressed={done[d.id]}
          className="flex min-h-11 w-full items-center gap-2.5 py-1.5 text-left text-[13px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine"
        >
          <span className="text-[17px]" style={{ color: done[d.id] ? "var(--color-green)" : "var(--color-muted)" }}>
            {done[d.id] ? "☑" : "☐"}
          </span>
          <span className="flex-1" style={{ textDecoration: done[d.id] ? "line-through" : "none", color: done[d.id] ? "var(--color-muted)" : "var(--color-asphalt)" }}>
            {d.label}
          </span>
          <span className="font-data text-[12px] font-bold text-muted">{formatFullDate(d.dueDate, timezone)}</span>
        </button>
      ))}
      {allDone ? (
        <div className="font-data mt-1.5 text-[11px] font-bold text-[#14764A]">✓ {t("docsAllReady")}</div>
      ) : (
        <div className="font-data mt-1.5 text-[11px] font-bold text-signalText">
          ⏱ {t("uploadBy", { date: formatFullDate(earliest, timezone) })}
        </div>
      )}
    </div>
  );
}
