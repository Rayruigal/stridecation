import { useTranslations } from "next-intl";
import type { FillProvenance } from "@stridecation/shared";

// Registration fill track — signature element. Green < 70, amber 70–89,
// signal ≥ 90 (signal orange = urgency only, per DESIGN_SYSTEM.md). Shows
// provenance when the figure is not directly reported.
function fillColor(pct: number): string {
  if (pct >= 90) return "var(--color-signal)";
  if (pct >= 70) return "var(--color-amber)";
  return "var(--color-green)";
}

const PROV_KEY: Record<FillProvenance, string> = {
  REPORTED: "provReported",
  ESTIMATED: "provEstimated",
  INFERRED: "provInferred",
  CROWDSOURCED: "provCrowdsourced",
};

export function FillTrack({
  pct,
  provenance,
  compact = false,
}: {
  pct: number;
  provenance?: FillProvenance;
  compact?: boolean;
}) {
  const t = useTranslations("fill");
  const color = fillColor(pct);
  return (
    <div className={compact ? "mt-1.5" : "mt-2.5"}>
      <div className="relative h-1.5 rounded-full bg-line">
        <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${pct}%`, background: color }} />
        {[25, 50, 75].map((k) => (
          <div key={k} className="absolute top-[-2px] h-2.5 w-px bg-[#D3CDBE]" style={{ left: `${k}%` }} />
        ))}
        <div
          className="absolute top-[-5px] h-2.5 w-2.5 rounded-full border-2 border-paper"
          style={{ left: `calc(${pct}% - 5px)`, background: color, boxShadow: "0 1px 3px rgba(0,0,0,.25)" }}
        />
      </div>
      {!compact && (
        <div className="mt-1.5 flex justify-between">
          <span className="font-data text-[11px] tracking-wide text-muted">{t("registration")}</span>
          <span className="font-data text-[11px] font-extrabold tracking-wide" style={{ color }}>
            {t("full", { pct })}
            {provenance && provenance !== "REPORTED" ? ` · ${t(PROV_KEY[provenance])}` : ""}
          </span>
        </div>
      )}
    </div>
  );
}
