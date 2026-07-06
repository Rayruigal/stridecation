import { useTranslations } from "next-intl";
import type { RegStatus } from "@stridecation/shared";

// Status chip — athlete register (Barlow caps). Colors per DESIGN_SYSTEM.md;
// signal orange only for FILLING_FAST (urgency).
const STYLE: Record<RegStatus, { bg: string; fg: string }> = {
  OPEN: { bg: "#E4F3EC", fg: "#14764A" },
  FILLING_FAST: { bg: "var(--color-signalSoft)", fg: "var(--color-signalText)" },
  LOTTERY_OPEN: { bg: "var(--color-blueSoft)", fg: "var(--color-blue)" },
  LOTTERY_CLOSED: { bg: "#EDEBE3", fg: "var(--color-muted)" },
  OPENS_SOON: { bg: "var(--color-amberSoft)", fg: "var(--color-amberText)" },
  SOLD_OUT: { bg: "#EDEBE3", fg: "var(--color-muted)" },
  CANCELLED: { bg: "#EDEBE3", fg: "var(--color-muted)" },
};

export function StatusChip({ status }: { status: RegStatus }) {
  const t = useTranslations("status");
  const s = STYLE[status] ?? STYLE.OPEN;
  return (
    <span
      className="font-data flex-none rounded-[5px] px-2.5 py-[5px] text-[10px] font-extrabold tracking-[0.08em]"
      style={{ background: s.bg, color: s.fg }}
    >
      {t(status)}
    </span>
  );
}
