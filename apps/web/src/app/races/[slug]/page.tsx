import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import type { PriceTierDTO } from "@stridecation/shared";
import { getRaceBySlug, isFollowing, hasSignal, getSignalSummary } from "@/lib/queries";
import { auth } from "@/auth";
import { FollowButton } from "@/components/FollowButton";
import { RegisteredChip } from "@/components/RegisteredChip";
import { Scene } from "@/components/Scene";
import { FillTrack } from "@/components/FillTrack";
import { ElevProfile } from "@/components/ElevProfile";
import { formatMoney, formatFullDate } from "@/lib/format";

// DECISION: dynamic (not ISR) because the page server-renders per-user state
// (follow + registered + auth). ARCHITECTURE.md's 60s-ISR-with-client-hydration
// for detail is a Phase 6 perf optimization; correctness first in Phase 2.
export const dynamic = "force-dynamic";

export default async function RaceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const race = await getRaceBySlug(slug);
  if (!race) notFound();
  const t = await getTranslations("detail");
  const session = await auth();
  const uid = session?.user?.id;
  const [following, registered, summary] = await Promise.all([
    uid ? isFollowing(uid, race.editionId) : Promise.resolve(false),
    uid ? hasSignal(uid, race.editionId, "REGISTERED") : Promise.resolve(false),
    getSignalSummary(race.editionId),
  ]);

  const deadlineFor = (dueDaysBeforeRace: number) => {
    const d = new Date(new Date(race.date).getTime() - dueDaysBeforeRace * 86_400_000);
    return formatFullDate(d.toISOString(), race.timezone);
  };

  return (
    <div>
      <Scene slug={race.slug} height={190}>
        <Link
          href="/"
          className="absolute left-3 top-3 min-h-9 rounded-full border-none bg-black/35 px-3 py-2 text-[13px] font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          ← {t("back")}
        </Link>
        <div className="absolute inset-x-4 bottom-3.5">
          <div className="font-serif text-[30px] font-semibold leading-[1.05] text-white [text-shadow:0_1px_8px_rgba(20,22,24,.45)]">
            {race.name}
          </div>
          <div className="text-xs text-white/90 [text-shadow:0_1px_6px_rgba(20,22,24,.5)]">
            {race.city}, {race.country} · {formatFullDate(race.date, race.timezone)}
          </div>
        </div>
      </Scene>

      <div className="p-4">
        {race.blurb && <p className="mb-3.5 font-serif text-[16px] italic leading-relaxed text-ink2">{race.blurb}</p>}

        <div className="mb-3.5 flex min-h-12 items-center gap-2.5 rounded-[14px] border border-[#CBDDD2] bg-pineSoft px-3.5 py-3 text-[13px] text-ink2">
          {race.followerCount > 0 && (
            <span className="flex">
              {["#2547F4", "#1C5B48", "#C07C04"].map((c, i) => (
                <span key={c} className="inline-block h-6 w-6 rounded-full border-2 border-pineSoft" style={{ background: c, marginLeft: i ? -8 : 0 }} />
              ))}
            </span>
          )}
          <span className="flex-1">
            <b>{race.followerCount > 0 ? t("runnersGoing", { count: race.followerCount }) : t("runnersGoingFirst")}</b>
            {summary.registeredThisWeek > 0 ? ` · ${t("registeredThisWeek", { count: summary.registeredThisWeek })}` : ` · ${t("runnersGoingSub")}`}
          </span>
          <span aria-hidden className="font-bold text-pine">›</span>
        </div>

        <div className="mb-3.5">
          <RegisteredChip
            editionId={race.editionId}
            slug={race.slug}
            initialRegistered={registered}
            isAuthed={Boolean(uid)}
          />
        </div>

        <Panel title={t("course")}>
          {race.elevProfile && <ElevProfile profile={race.elevProfile} />}
          <div className="mt-2.5 flex items-center gap-6">
            {race.elevGainM != null && <Fact value={`+${race.elevGainM}m`} label={t("elevation")} />}
            {race.weatherTypical && <Fact value={race.weatherTypical.split("·")[0].trim()} label={t("typicalRaceDay")} />}
            <Fact value="42.2km" label={t("distance")} />
          </div>
        </Panel>

        <Panel title={t("priceLadder")}>
          {race.tiers.map((tier) => (
            <TierRow key={`${tier.label}-${tier.sortOrder}`} tier={tier} currency={race.currency} untilLabel={(d) => t("until", { date: d })} timezone={race.timezone} />
          ))}
          <div className="pt-2">
            <FillTrack pct={race.fillPct} provenance={race.fillProvenance} />
          </div>
        </Panel>

        <Panel title={t("makeItATrip")}>
          <DocLine icon="✈">{t("tripEstimate", { amount: formatMoney(race.tripEstCents, race.currency) })}</DocLine>
          {race.stayHint && <DocLine icon="🛏">{t("runnersStay", { hint: race.stayHint })}</DocLine>}
          {race.weatherTypical && <DocLine icon="☀">{race.weatherTypical}</DocLine>}
        </Panel>

        <Panel title={t("documents")}>
          {race.docRequirements.map((d) => (
            <div key={d.id} className="flex min-h-9 items-center gap-2.5 py-2 text-[13px] text-asphalt">
              <span className="text-[17px] text-muted">☐</span>
              <span className="flex-1">{d.label}</span>
              <span className="font-data text-[12px] font-bold text-muted">{deadlineFor(d.dueDaysBeforeRace)}</span>
            </div>
          ))}
          {race.website && (
            <a href={race.website} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-[12px] font-semibold text-pine underline">
              {t("officialSite")} →
            </a>
          )}
        </Panel>

        <FollowButton
          editionId={race.editionId}
          slug={race.slug}
          city={race.city}
          initialFollowing={following}
          isAuthed={Boolean(session?.user?.id)}
        />
        <p className="px-1 pt-2 text-center text-[10.5px] text-muted">{t("followNote")}</p>
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-3 rounded-2xl border border-line bg-paper p-3.5">
      <div className="font-data mb-2.5 text-[13px] font-extrabold tracking-[0.12em] text-asphalt">{title}</div>
      {children}
    </section>
  );
}

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col">
      <span className="font-data text-[17px] font-extrabold leading-tight text-asphalt">{value}</span>
      <span className="mt-px text-[10px] uppercase tracking-wide text-muted">{label}</span>
    </div>
  );
}

function DocLine({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-9 items-center gap-2.5 py-2 text-[13px] text-asphalt">
      <span>{icon}</span>
      <span>{children}</span>
    </div>
  );
}

function TierRow({
  tier,
  currency,
  untilLabel,
  timezone,
}: {
  tier: PriceTierDTO;
  currency: string;
  untilLabel: (date: string) => string;
  timezone: string;
}) {
  const sold = tier.status === "SOLD" || tier.status === "CLOSED";
  const dotColor = sold ? "var(--color-line)" : tier.status === "OPEN" ? "var(--color-green)" : "var(--color-amber)";
  const priceClass = sold ? "text-muted line-through" : tier.status === "OPEN" ? "text-[#14764A]" : "text-amberText";
  return (
    <div className="flex items-center gap-2.5 border-b border-dashed border-line py-2 last:border-b-0">
      <span className="h-2.5 w-2.5 flex-none rounded-full" style={{ background: dotColor }} />
      <div className="flex-1 text-[13px] text-ink2">
        {tier.label}
        {tier.deadline ? ` · ${untilLabel(formatFullDate(tier.deadline, timezone))}` : ""}
      </div>
      <div className={`font-data text-[17px] font-extrabold ${priceClass}`}>{formatMoney(tier.priceCents, currency)}</div>
    </div>
  );
}
