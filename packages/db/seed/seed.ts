// Idempotent seed — implemented fully in Phase 0.
// Each races.json entry creates one RaceSeries (keyed by slug) + its RaceEdition
// (keyed by [seriesId, year]), with tiers and document requirements replaced.
// Editions carry timezone (IANA) and fillProvenance. Money is already cents;
// dates are date-only strings (store as UTC midnight, interpret in edition tz).
// Safe to re-run.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const data = JSON.parse(readFileSync(join(__dirname, "races.json"), "utf8"));
console.log(`races.json contains ${data.races.length} races.`);
console.error("seed not implemented — Phase 0 task 4 (upsert series + editions, tiers, docs via Prisma)");
process.exit(1);
