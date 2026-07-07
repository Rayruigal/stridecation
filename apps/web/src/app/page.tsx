import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { racesQuerySchema } from "@stridecation/shared";
import Link from "next/link";
import { getRaces, getAvailableMonths, getAvailableRegions } from "@/lib/queries";
import { FilterBar } from "@/components/FilterBar";
import { RaceCard } from "@/components/RaceCard";
import { ViewToggle } from "@/components/ViewToggle";
import { MapView, type MapRace } from "@/components/MapView";

// Discover — the public destination-first race list. Server component; filters
// come from the URL (client FilterBar writes them). 60s ISR for the base page.
export const revalidate = 60;

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const t = await getTranslations("discover");
  const tMy = await getTranslations("myRaces");
  const session = await auth();
  const raw = await searchParams;
  // Coerce to a flat record for zod; ignore array-valued duplicates.
  const flat: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) if (typeof v === "string") flat[k] = v;

  const parsed = racesQuerySchema.safeParse(flat);
  const query = parsed.success ? parsed.data : racesQuerySchema.parse({});

  const [{ races }, availableMonths, availableRegions] = await Promise.all([
    getRaces(query),
    getAvailableMonths(),
    getAvailableRegions(),
  ]);
  const isMap = flat.view === "map";
  const hasFilters = Boolean(flat.q || flat.region || flat.month || flat.openOnly);

  const mapRaces: MapRace[] = races.map((r) => ({
    slug: r.slug,
    name: r.name,
    lat: r.lat,
    lng: r.lng,
    regStatus: r.regStatus,
    currentPriceCents: r.currentPriceCents,
    currency: r.currency,
    fillPct: r.fillPct,
    fillProvenance: r.fillProvenance,
    date: r.date,
    timezone: r.timezone,
  }));

  return (
    <div>
      <div className="flex justify-end px-4 pt-3">
        <Link href={session?.user ? "/my-races" : "/signin"} className="font-data text-[11px] font-bold uppercase tracking-[0.12em] text-pine">
          {session?.user ? tMy("nav") : tMy("navSignIn")}
        </Link>
      </div>
      <header className="flex items-end justify-between gap-2.5 px-4 pb-2.5 pt-1">
        <div>
          <div className="font-data text-[11px] font-bold tracking-[0.18em] text-pine">{t("eyebrow")}</div>
          <h1 className="font-serif text-[34px] font-semibold leading-none text-asphalt">{t("title")}</h1>
        </div>
        <ViewToggle />
      </header>

      <FilterBar availableMonths={availableMonths} availableRegions={availableRegions} />

      {isMap ? (
        races.length === 0 ? (
          <EmptyState message={t("empty")} showClear={hasFilters} clearLabel={t("clearFilters")} />
        ) : (
          <MapView races={mapRaces} />
        )
      ) : (
        <div className="px-4 pb-4">
          {races.length === 0 ? (
            <EmptyState message={t("empty")} showClear={hasFilters} clearLabel={t("clearFilters")} />
          ) : (
            <>
              {races.map((race) => (
                <RaceCard key={race.editionId} race={race} />
              ))}
              <p className="px-1 pb-2 pt-0.5 text-[10.5px] text-muted">{t("tripFootnote")}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function EmptyState({ message, showClear, clearLabel }: { message: string; showClear: boolean; clearLabel: string }) {
  return (
    <div className="flex flex-col items-center gap-3 px-3 py-8 text-center">
      <p className="text-sm leading-relaxed text-muted">{message}</p>
      {showClear && (
        <Link
          href="/"
          className="font-data min-h-9 rounded-full border border-line bg-paper px-4 py-2 text-xs font-bold uppercase tracking-wide text-pine"
        >
          {clearLabel}
        </Link>
      )}
    </div>
  );
}
