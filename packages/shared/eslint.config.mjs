// Flat ESLint config for @stridecation/shared.
// Enforces the CLAUDE.md time rule: raw `new Date()` / `Date.now()` are banned
// in domain logic. The ONLY sanctioned time source is the clock module
// (clock.ts is exempt below); UI formatting and tests are also exempt.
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
    files: ["src/**/*.ts"],
    languageOptions: { parser: tseslint.parser },
    rules: noRawDate,
  },
  {
    // Exempt: the clock module itself (the sanctioned Date source) and tests.
    files: ["src/clock.ts", "**/*.test.ts", "**/*.spec.ts"],
    rules: { "no-restricted-syntax": "off" },
  },
);
