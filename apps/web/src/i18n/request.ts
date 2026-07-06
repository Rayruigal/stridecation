import { getRequestConfig } from "next-intl/server";

// Europe-first, single-locale launch: no locale routing yet, but every
// user-facing string already flows through the catalog so translation later is
// data, not surgery (DESIGN_SYSTEM.md § i18n). Add locales here when needed.
export const locale = "en";

export default getRequestConfig(async () => {
  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
