import { getTranslations } from "next-intl/server";
import { racesQuerySchema } from "@stridecation/shared";
import { getRaces, getAvailableMonths } from "@/lib/queries";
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
  const raw = await searchParams;
  // Coerce to a flat record for zod; ignore array-valued duplicates.
  const flat: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) if (typeof v === "string") flat[k] = v;

  const parsed = racesQuerySchema.safeParse(flat);
  const query = parsed.success ? parsed.data : racesQuerySchema.parse({});

  const [{ races }, availableMonths] = await Promise.all([getRaces(query), getAvailableMonths()]);
  const isMap = flat.view === "map";

  const mapRaces: MapRace[] = races.map((r) => ({
    slug: r.slug,
    name: r.name,
    lat: r.lat,
    lng: r.lng,
    regStatus: r.regStatus,
    currentPriceCents: r.currentPriceCents,
    currency: r.currency,
    fillPct: r.fillPct,
    date: r.date,
    timezone: r.timezone,
  }));

  return (
    <div>
      <header className="flex items-end justify-between gap-2.5 px-4 pb-2.5 pt-5">
        <div>
          <div className="font-data text-[11px] font-bold tracking-[0.18em] text-pine">{t("eyebrow")}</div>
          <h1 className="font-serif text-[34px] font-semibold leading-none text-asphalt">{t("title")}</h1>
        </div>
        <ViewToggle />
      </header>

      <FilterBar availableMonths={availableMonths} />

      {isMap ? (
        races.length === 0 ? (
          <div className="px-4 pb-4 text-center text-sm leading-relaxed text-muted">{t("empty")}</div>
        ) : (
          <MapView races={mapRaces} />
        )
      ) : (
        <div className="px-4 pb-4">
          {races.length === 0 ? (
            <div className="px-3 py-6 text-center text-sm leading-relaxed text-muted">{t("empty")}</div>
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
