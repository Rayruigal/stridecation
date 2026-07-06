import Link from "next/link";
import { getTranslations } from "next-intl/server";

// Branded 404 — never drop the user onto a bare unstyled page (DESIGN_SYSTEM.md:
// dead ends must direct somewhere, never apologize).
export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-sand p-8 text-center">
      <div className="font-data text-[11px] font-bold tracking-[0.18em] text-pine">{t("eyebrow")}</div>
      <h1 className="font-serif text-3xl font-semibold text-asphalt">{t("title")}</h1>
      <p className="max-w-xs text-sm leading-relaxed text-muted">{t("body")}</p>
      <Link href="/" className="font-data min-h-11 rounded-full bg-pine px-6 py-3 text-sm font-bold uppercase tracking-wide text-white">
        {t("cta")}
      </Link>
    </div>
  );
}
