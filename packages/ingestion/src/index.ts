// Ingestion worker entrypoint — implemented in Phase 3.
// `pnpm ingest:once [--race=slug]` → single pass over active races.
// Default mode → BullMQ repeatable jobs, 1/race/hour.
// Pipeline per race: adapter.fetch → store RaceSnapshot → diff() →
// apply changes + fan out Notifications (single transaction).
// See docs/ARCHITECTURE.md and CLAUDE.md guardrails (politeness rules).
console.error("ingestion worker not implemented — Phase 3 (see docs/IMPLEMENTATION_PLAN.md)");
process.exit(1);
