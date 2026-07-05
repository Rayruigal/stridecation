// @stridecation/ingestion lint — the repo-wide time-ban base. Critical here: the
// diff engine (src/diff.ts) and all deadline math must read time via the injected
// clock, never raw Date. See ../../eslint.config.base.mjs and CLAUDE.md.
export { default } from "../../eslint.config.base.mjs";
