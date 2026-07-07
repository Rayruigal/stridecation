// Server-only DB queries for Discovery (Phase 1). Maps Prisma rows to the shared
// RaceCard/RaceDetail composites (series + next-upcoming edition). Prisma is
// imported only here and in other server modules — never in client components.
import "server-only";
import { prisma, type Prisma } from "@stridecation/db";
import { clock, type RaceCard, type RaceDetail, type RacesQuery, type Region } from "@stridecation/shared";

const OPEN_STATUSES = ["OPEN", "LOTTERY_OPEN", "FILLING_FAST"] as const;

// Series + its editions; we pick the next-upcoming edition (soonest date ≥ now,
// else the latest past one) as the composite the UI treats as one race.
const seriesInclude = {
  editions: {
    orderBy: { date: "asc" } as const,
    include: { tiers: { orderBy: { sortOrder: "asc" } as const } },
  },
} satisfies Prisma.RaceSeriesInclude;

type SeriesWithEditions = Prisma.RaceSeriesGetPayload<{ include: typeof seriesInclude }>;

function pickEdition<T extends { date: Date }>(editions: T[], now: Date): T | undefined {
  const future = editions.filter((e) => e.date.getTime() >= now.getTime());
  return future[0] ?? editions[editions.length - 1];
}

function toCard(s: SeriesWithEditions, now: Date): RaceCard | null {
  const e = pickEdition(s.editions, now);
  if (!e) return null;
  return {
    id: s.id,
    editionId: e.id,
    year: e.year,
    timezone: e.timezone,
    slug: s.slug,
    name: s.name,
    city: s.city,
    country: s.country,
    region: s.region as Region,
    lat: s.lat,
    lng: s.lng,
    date: e.date.toISOString(),
    regStatus: e.regStatus,
    fillPct: e.fillPct,
    fillProvenance: e.fillProvenance,
    currentPriceCents: e.currentPriceCents,
    currency: e.currency,
    tripEstCents: e.tripEstCents,
    tags: s.tags,
    // Phase 3 (ingestion) populates this from the latest ChangeEvent ≤ 14 days.
    // No change events exist pre-Phase-3, so it is null. See docs/API_SPEC.md.
    alert: null,
    hasScene: s.hasScene,
  };
}

export interface GetRacesResult {
  races: RaceCard[];
  nextCursor: string | null;
}

// ---- follow model (Phase 2) ----

export async function isFollowing(userId: string, editionId: string): Promise<boolean> {
  const f = await prisma.follow.findUnique({ where: { userId_editionId: { userId, editionId } } });
  return f !== null;
}

/** Idempotent follow. Returns true if newly created, false if already following. */
export async function followEdition(userId: string, editionId: string): Promise<boolean> {
  const existing = await prisma.follow.findUnique({ where: { userId_editionId: { userId, editionId } } });
  if (existing) return false;
  await prisma.follow.create({ data: { userId, editionId, alertsOn: true } });
  return true;
}

export async function unfollowEdition(userId: string, editionId: string): Promise<void> {
  await prisma.follow.deleteMany({ where: { userId, editionId } });
}

export interface MyRaceDoc {
  id: string;
  label: string;
  dueDate: string; // ISO — race date minus dueDaysBeforeRace, in edition tz
  done: boolean;
}

export interface MyRaceCard extends RaceCard {
  followedAt: string;
  daysToGo: number;
  docsDone: number;
  docsTotal: number;
  docs: MyRaceDoc[];
}

/** The signed-in user's followed races (soonest first) with countdown + doc progress. */
export async function getMyRaces(userId: string): Promise<MyRaceCard[]> {
  const now = clock.now();
  const follows = await prisma.follow.findMany({
    where: { userId },
    include: {
      edition: {
        include: {
          series: true,
          tiers: { orderBy: { sortOrder: "asc" } },
          docs: {
            orderBy: { sortOrder: "asc" },
            include: { statuses: { where: { userId }, select: { done: true } } },
          },
        },
      },
    },
  });

  const cards = follows.map((f) => {
    const e = f.edition;
    const s = e.series;
    const card = toCard({ ...s, editions: [{ ...e, tiers: e.tiers }] } as unknown as SeriesWithEditions, now)!;
    const daysToGo = Math.max(0, Math.ceil((e.date.getTime() - now.getTime()) / 86_400_000));
    const docs: MyRaceDoc[] = e.docs.map((d) => ({
      id: d.id,
      label: d.label,
      dueDate: new Date(e.date.getTime() - d.dueDaysBeforeRace * 86_400_000).toISOString(),
      done: d.statuses[0]?.done ?? false,
    }));
    return {
      ...card,
      followedAt: f.createdAt.toISOString(),
      daysToGo,
      docsDone: docs.filter((d) => d.done).length,
      docsTotal: docs.length,
      docs,
    };
  });
  return cards.sort((a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug));
}

/** Toggle whether alerts are on for a followed edition. Returns false if not following. */
export async function setAlerts(userId: string, editionId: string, alertsOn: boolean): Promise<boolean> {
  const res = await prisma.follow.updateMany({ where: { userId, editionId }, data: { alertsOn } });
  return res.count > 0;
}

// ---- documents, profile, signals (Phase 2) ----

export type DocStatusResult = "ok" | "not_found" | "not_following";

/** Toggle a document's done state — only for a race the user follows (the plan's
 *  "following is required for doc tracking", enforced at the contract layer). */
export async function setDocStatus(userId: string, requirementId: string, done: boolean): Promise<DocStatusResult> {
  const req = await prisma.documentRequirement.findUnique({
    where: { id: requirementId },
    select: { editionId: true },
  });
  if (!req) return "not_found";
  const following = await prisma.follow.findUnique({
    where: { userId_editionId: { userId, editionId: req.editionId } },
  });
  if (!following) return "not_following";
  await prisma.userDocumentStatus.upsert({
    where: { userId_requirementId: { userId, requirementId } },
    create: { userId, requirementId, done, doneAt: done ? clock.now() : null },
    update: { done, doneAt: done ? clock.now() : null },
  });
  return "ok";
}

export async function getProfile(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true, homeAirport: true, locale: true, consentEmailAlerts: true },
  });
}

export async function updateProfile(
  userId: string,
  data: { name?: string; homeAirport?: string; locale?: string; consentEmailAlerts?: boolean },
): Promise<void> {
  await prisma.user.update({ where: { id: userId }, data });
}

/** Set alert-email consent only when a user is first created (signup opt-in);
 *  never overrides an existing user's choice. */
export async function setSignupConsent(userId: string, consent: boolean): Promise<void> {
  if (consent) await prisma.user.update({ where: { id: userId }, data: { consentEmailAlerts: true } });
}

/** Idempotent registration signal (Phase 2: REGISTERED only). Returns newly-created. */
export async function addSignal(
  userId: string,
  editionId: string,
  kind: "REGISTERED" | "PRICE_PAID" | "SOLD_OUT_SEEN",
  priceCents?: number,
): Promise<boolean> {
  const existing = await prisma.registrationSignal.findUnique({
    where: { editionId_userId_kind: { editionId, userId, kind } },
  });
  if (existing) return false;
  await prisma.registrationSignal.create({ data: { userId, editionId, kind, priceCents } });
  return true;
}

export async function hasSignal(userId: string, editionId: string, kind: "REGISTERED"): Promise<boolean> {
  const s = await prisma.registrationSignal.findUnique({
    where: { editionId_userId_kind: { editionId, userId, kind } },
  });
  return s !== null;
}

/** Social-proof summary for a race edition. `medianPaidCents` is null until
 *  Phase 3.5 ships PRICE_PAID signals (API_SPEC shape). */
export async function getSignalSummary(
  editionId: string,
): Promise<{ registeredThisWeek: number; medianPaidCents: number | null }> {
  const weekAgo = new Date(clock.now().getTime() - 7 * 86_400_000);
  const registeredThisWeek = await prisma.registrationSignal.count({
    where: { editionId, kind: "REGISTERED", createdAt: { gte: weekAgo } },
  });
  return { registeredThisWeek, medianPaidCents: null };
}

/** Discovery list. Filters compose; sorted by edition date ascending. */
export async function getRaces(q: RacesQuery): Promise<GetRacesResult> {
  const now = clock.now();
  // Fetch matching series (text/region filter in SQL), then resolve editions and
  // apply edition-scoped filters (month/openOnly) in code — editions are 1:few.
  const where: Prisma.RaceSeriesWhereInput = {};
  if (q.region) where.region = q.region;
  if (q.q) {
    where.OR = [
      { name: { contains: q.q, mode: "insensitive" } },
      { city: { contains: q.q, mode: "insensitive" } },
      { country: { contains: q.q, mode: "insensitive" } },
    ];
  }

  const series = await prisma.raceSeries.findMany({
    where,
    include: seriesInclude,
    orderBy: { slug: "asc" }, // stable base order (Postgres row order is otherwise arbitrary)
  });

  let cards = series
    .map((s) => toCard(s, now))
    .filter((c): c is RaceCard => c !== null)
    .filter((c) => {
      if (q.month) {
        const m = new Date(c.date).getUTCMonth() + 1; // month filter is calendar-approx
        if (m !== q.month) return false;
      }
      if (q.openOnly && !OPEN_STATUSES.includes(c.regStatus as (typeof OPEN_STATUSES)[number])) {
        return false;
      }
      return true;
    })
    // Deterministic order: by date, then slug as a tiebreak for same-date races
    // (e.g. Amsterdam & Cape Town both 18 Oct) so results and screenshots are stable.
    .sort((a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug));

  // Cursor pagination on the sorted list (cursor = editionId of the last item seen).
  if (q.cursor) {
    const idx = cards.findIndex((c) => c.editionId === q.cursor);
    if (idx >= 0) cards = cards.slice(idx + 1);
  }
  const page = cards.slice(0, q.limit);
  const nextCursor = cards.length > q.limit ? page[page.length - 1].editionId : null;
  return { races: page, nextCursor };
}

/** Distinct calendar months (1–12) that have a resolved upcoming edition — for
 *  the discovery month chips, so we only offer months that return results. */
export async function getAvailableMonths(): Promise<number[]> {
  const now = clock.now();
  const series = await prisma.raceSeries.findMany({ include: seriesInclude });
  const months = new Set<number>();
  for (const s of series) {
    const e = pickEdition(s.editions, now);
    if (e) months.add(new Date(e.date.toISOString()).getUTCMonth() + 1);
  }
  return [...months].sort((a, b) => a - b);
}

/** Distinct regions that have a resolved upcoming edition — for discovery chips,
 *  so we don't offer a region with zero races. */
export async function getAvailableRegions(): Promise<Region[]> {
  const now = clock.now();
  const series = await prisma.raceSeries.findMany({ include: seriesInclude });
  const regions = new Set<Region>();
  for (const s of series) {
    if (pickEdition(s.editions, now)) regions.add(s.region as Region);
  }
  const order: Region[] = ["Europe", "North America", "South America", "Asia", "Africa", "Oceania"];
  return order.filter((r) => regions.has(r));
}

/** Race detail by series slug (with the next-upcoming edition's tiers + docs). */
export async function getRaceBySlug(slug: string): Promise<RaceDetail | null> {
  const now = clock.now();
  const s = await prisma.raceSeries.findUnique({
    where: { slug },
    include: {
      ...seriesInclude,
      editions: {
        orderBy: { date: "asc" },
        include: {
          tiers: { orderBy: { sortOrder: "asc" } },
          docs: { orderBy: { sortOrder: "asc" } },
          _count: { select: { follows: true } },
        },
      },
    },
  });
  if (!s) return null;
  const card = toCard(s as unknown as SeriesWithEditions, now);
  if (!card) return null;
  const e = pickEdition(s.editions, now)!;

  return {
    ...card,
    blurb: s.blurb,
    weatherTypical: s.weatherTypical,
    elevGainM: s.elevGainM,
    elevProfile: (s.elevProfile as number[] | null) ?? null,
    stayHint: s.stayHint,
    website: s.website,
    tiers: e.tiers.map((t) => ({
      label: t.label,
      priceCents: t.priceCents,
      status: t.status,
      deadline: t.deadline ? t.deadline.toISOString() : null,
      sortOrder: t.sortOrder,
    })),
    docRequirements: e.docs.map((d) => ({
      id: d.id,
      label: d.label,
      dueDaysBeforeRace: d.dueDaysBeforeRace,
    })),
    followerCount: e._count.follows,
  };
}
