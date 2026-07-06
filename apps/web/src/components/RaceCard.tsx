import Link from "next/link";
import { useTranslations } from "next-intl";
import type { RaceCard as RaceCardDTO } from "@stridecation/shared";
import { Scene } from "./Scene";
import { FillTrack } from "./FillTrack";
import { StatusChip } from "./StatusChip";
import { formatMoney, formatShortDate } from "@/lib/format";

// Destination card — the Discover list unit. Whole card links to detail.
export function RaceCard({ race }: { race: RaceCardDTO }) {
  const t = useTranslations("discover");
  return (
    <Link
      href={`/races/${race.slug}`}
      className="mb-3.5 block overflow-hidden rounded-[18px] border border-line bg-paper transition-colors hover:border-pine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine"
    >
      <Scene slug={race.slug}>
        <div className="absolute inset-0 flex items-end justify-between p-3.5" style={{ background: "linear-gradient(to top, rgba(20,22,24,.42), rgba(20,22,24,0) 55%)" }}>
          <div>
            <div className="font-serif text-[21px] font-semibold text-white [text-shadow:0_1px_8px_rgba(20,22,24,.45)]">
              {race.name}
            </div>
            <div className="text-xs text-white/90 [text-shadow:0_1px_6px_rgba(20,22,24,.5)]">
              {race.city}, {race.country}
            </div>
          </div>
        </div>
      </Scene>
      <div className="px-3.5 pb-3.5 pt-3">
        <div className="flex items-center gap-4">
          <Fact value={formatShortDate(race.date, race.timezone)} label={t("raceDay")} />
          <Fact value={formatMoney(race.currentPriceCents, race.currency)} label={t("entry")} />
          <Fact value={`≈${formatMoney(race.tripEstCents, race.currency)}`} label={t("tripEst")} />
          <div className="ml-auto">
            <StatusChip status={race.regStatus} />
          </div>
        </div>
        {race.alert && (
          <div className="mt-2.5 rounded-[9px] border border-[#F5CDB9] bg-signalSoft px-2.5 py-2 text-xs font-semibold text-[#A83409]">
            ⚡ {race.alert}
          </div>
        )}
        <FillTrack pct={race.fillPct} provenance={race.fillProvenance} compact />
      </div>
    </Link>
  );
}

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-[17px] font-extrabold leading-tight text-asphalt">{value}</span>
      <span className="mt-px text-[10px] uppercase tracking-wide text-muted">{label}</span>
    </div>
  );
}
