// Shared flat ESLint base — the CLAUDE.md time rule, enforced repo-wide.
// Raw `new Date()` / `Date.now()` are banned in domain logic; the ONLY sanctioned
// time source is the clock module (@stridecation/shared `Clock`). Exempt: the
// clock module itself, and tests. Each TS package re-exports this from its own
// eslint.config.mjs so the ban reaches ingestion (the diff engine / deadline
// math) and db, not just shared.
import tseslint from "typescript-eslint";

const noRawDate = {
  "no-restricted-syntax": [
    "error",
    {
      selector: "NewExpression[callee.name='Date'][arguments.length=0]",
      message:
        "Raw `new Date()` is banned in domain logic — read time via the injected clock (@stridecation/shared `Clock`). See CLAUDE.md.",
    },
    {
      selector: "CallExpression[callee.object.name='Date'][callee.property.name='now']",
      message:
        "Raw `Date.now()` is banned in domain logic — use the injected clock. See CLAUDE.md.",
    },
  ],
};

export default tseslint.config(
  {
    files: ["**/*.ts"],
    languageOptions: { parser: tseslint.parser },
    rules: noRawDate,
  },
  {
    // Exempt only: the clock module (the sanctioned Date source) and tests.
    // datetime.ts is NOT exempt — it uses no ambient `now`, so the ban should
    // keep guarding it against a future argless `new Date()`.
    files: ["**/clock.ts", "**/*.test.ts", "**/*.spec.ts"],
    rules: { "no-restricted-syntax": "off" },
  },
);
