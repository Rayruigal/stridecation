// Idempotent seed (Phase 0). Each races.json entry creates one RaceSeries
// (keyed by slug) + its RaceEdition (keyed by [seriesId, year]), with tiers and
// document requirements replaced on every run. Money is already integer cents.
// Date-only strings are materialized to the UTC instant of a wall-clock time IN
// edition.timezone (race day = local noon, deadline = local end-of-day) so they
// round-trip to the same calendar date in every zone — a fixed UTC hour would
// roll the date back a day for western zones (see @stridecation/shared/datetime).
// Safe to re-run.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient, type Prisma } from "@prisma/client";
import { raceDateToUtc, deadlineToUtc } from "@stridecation/shared";

const prisma = new PrismaClient();

interface SeedTier {
  label: string;
  priceCents: number;
  status: Prisma.PriceTierCreateManyEditionInput["status"];
  deadline?: string;
  sortOrder: number;
}
interface SeedDoc {
  label: string;
  description?: string;
  dueDaysBeforeRace: number;
  sortOrder: number;
}
interface SeedRace {
  slug: string;
  name: string;
  city: string;
  country: string;
  countryCode: string;
  region: string;
  lat: number;
  lng: number;
  date: string; // YYYY-MM-DD
  year: number;
  timezone: string;
  distanceKm?: number;
  elevGainM?: number;
  elevProfile?: number[];
  blurb?: string;
  weatherTypical?: string;
  stayHint?: string;
  tags?: string[];
  website?: string;
  hasScene?: boolean;
  regStatus: Prisma.RaceEditionCreateInput["regStatus"];
  fillPct: number;
  fillProvenance: Prisma.RaceEditionCreateInput["fillProvenance"];
  currentPriceCents?: number;
  currency: string;
  tripEstCents?: number;
  registrationUrl?: string;
  tiers?: SeedTier[];
  docs?: SeedDoc[];
}

async function main() {
  const path = join(__dirname, "races.json");
  const { races } = JSON.parse(readFileSync(path, "utf8")) as { races: SeedRace[] };
  console.log(`Seeding ${races.length} races from ${path} …`);

  for (const r of races) {
    const series = await prisma.raceSeries.upsert({
      where: { slug: r.slug },
      create: {
        slug: r.slug,
        name: r.name,
        city: r.city,
        country: r.country,
        countryCode: r.countryCode,
        region: r.region,
        lat: r.lat,
        lng: r.lng,
        elevGainM: r.elevGainM,
        elevProfile: r.elevProfile ?? undefined,
        blurb: r.blurb,
        weatherTypical: r.weatherTypical,
        stayHint: r.stayHint,
        tags: r.tags ?? [],
        website: r.website,
        hasScene: r.hasScene ?? false,
      },
      update: {
        name: r.name,
        city: r.city,
        country: r.country,
        countryCode: r.countryCode,
        region: r.region,
        lat: r.lat,
        lng: r.lng,
        elevGainM: r.elevGainM,
        elevProfile: r.elevProfile ?? undefined,
        blurb: r.blurb,
        weatherTypical: r.weatherTypical,
        stayHint: r.stayHint,
        tags: r.tags ?? [],
        website: r.website,
        hasScene: r.hasScene ?? false,
      },
    });

    const editionData = {
      year: r.year,
      date: raceDateToUtc(r.date, r.timezone),
      timezone: r.timezone,
      distanceKm: r.distanceKm ?? 42.195,
      regStatus: r.regStatus,
      fillPct: r.fillPct,
      fillProvenance: r.fillProvenance,
      currentPriceCents: r.currentPriceCents,
      currency: r.currency,
      tripEstCents: r.tripEstCents,
      registrationUrl: r.registrationUrl ?? r.website,
    };

    const edition = await prisma.raceEdition.upsert({
      where: { seriesId_year: { seriesId: series.id, year: r.year } },
      create: { seriesId: series.id, ...editionData },
      update: editionData,
    });

    // Tiers and docs are fully replaced each run (idempotent, keeps them in sync).
    await prisma.priceTier.deleteMany({ where: { editionId: edition.id } });
    if (r.tiers?.length) {
      await prisma.priceTier.createMany({
        data: r.tiers.map((t) => ({
          editionId: edition.id,
          label: t.label,
          priceCents: t.priceCents,
          status: t.status,
          deadline: t.deadline ? deadlineToUtc(t.deadline, r.timezone) : null,
          sortOrder: t.sortOrder,
        })),
      });
    }

    await prisma.documentRequirement.deleteMany({ where: { editionId: edition.id } });
    if (r.docs?.length) {
      await prisma.documentRequirement.createMany({
        data: r.docs.map((d) => ({
          editionId: edition.id,
          label: d.label,
          description: d.description,
          dueDaysBeforeRace: d.dueDaysBeforeRace,
          sortOrder: d.sortOrder,
        })),
      });
    }

    console.log(`  ✓ ${r.slug} (${r.year}) — ${r.tiers?.length ?? 0} tiers, ${r.docs?.length ?? 0} docs`);
  }

  const [series, editions, tiers, docs] = await Promise.all([
    prisma.raceSeries.count(),
    prisma.raceEdition.count(),
    prisma.priceTier.count(),
    prisma.documentRequirement.count(),
  ]);
  console.log(`Done. ${series} series, ${editions} editions, ${tiers} tiers, ${docs} doc requirements.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
