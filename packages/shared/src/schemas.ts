// @stridecation/shared — zod schemas for API payloads (see docs/API_SPEC.md).
// Every API input is validated with one of these; handlers return typed errors
// { error: { code, message } }. Kept in sync with the TS types in ./types.ts.
import { z } from "zod";

export const regionSchema = z.enum([
  "Europe",
  "North America",
  "South America",
  "Asia",
  "Africa",
  "Oceania",
]);

// GET /api/races query params (all optional). Coerce since they arrive as strings.
export const racesQuerySchema = z.object({
  q: z.string().trim().min(1).max(100).optional(),
  region: regionSchema.optional(),
  month: z.coerce.number().int().min(1).max(12).optional(),
  openOnly: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});
export type RacesQuery = z.infer<typeof racesQuerySchema>;

// Signals (Phase 2 REGISTERED chip; Phase 3.5 adds the rest).
export const signalKindSchema = z.enum([
  "REGISTERED",
  "PRICE_PAID",
  "SOLD_OUT_SEEN",
]);
export const signalBodySchema = z.object({
  kind: signalKindSchema,
  priceCents: z.number().int().positive().optional(),
});
export type SignalBody = z.infer<typeof signalBodySchema>;

// PATCH /api/me/docs/[requirementId]
export const docStatusBodySchema = z.object({ done: z.boolean() });

// PATCH /api/me/profile
export const profilePatchSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  homeAirport: z
    .string()
    .trim()
    .regex(/^[A-Z]{3}$/, "IATA code")
    .optional(),
  locale: z.string().trim().min(2).max(10).optional(),
  consentEmailAlerts: z.boolean().optional(),
});

// PATCH /api/me/editions/[editionId]/alerts
export const alertsPatchSchema = z.object({ alertsOn: z.boolean() });
