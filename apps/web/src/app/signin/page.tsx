import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { auth, signIn } from "@/auth";

// Sign-in (Phase 2). Providers render conditionally on their secrets: Google
// and email magic-link (Resend) in production; an env-gated test-login for local
// dev + e2e. Server actions call Auth.js signIn and redirect.
export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const session = await auth();
  const { callbackUrl } = await searchParams;
  const redirectTo = callbackUrl && callbackUrl.startsWith("/") ? callbackUrl : "/my-races";
  if (session?.user) redirect(redirectTo);

  const t = await getTranslations("signin");
  const googleOn = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  const emailOn = Boolean(process.env.RESEND_API_KEY);
  const testOn = process.env.E2E_TEST_LOGIN === "1";

  return (
    <div className="flex min-h-screen flex-col justify-center gap-5 p-8">
      <div>
        <div className="font-data text-[11px] font-bold tracking-[0.18em] text-pine">{t("eyebrow")}</div>
        <h1 className="font-serif text-3xl font-semibold text-asphalt">{t("title")}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{t("subtitle")}</p>
      </div>

      {googleOn && (
        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo });
          }}
        >
          <button type="submit" className="min-h-12 w-full rounded-xl border border-line bg-paper text-sm font-bold text-asphalt">
            {t("google")}
          </button>
        </form>
      )}

      {emailOn && (
        <form
          className="flex flex-col gap-2"
          action={async (fd) => {
            "use server";
            await signIn("resend", { email: String(fd.get("email") ?? ""), redirectTo });
          }}
        >
          <input
            name="email"
            type="email"
            required
            placeholder={t("emailPlaceholder")}
            aria-label={t("emailPlaceholder")}
            className="min-h-12 rounded-xl border border-line bg-paper px-3.5 text-sm outline-none focus:border-pine"
          />
          <ConsentField label={t("consent")} />
          <button type="submit" className="font-data min-h-12 rounded-xl bg-pine text-sm font-extrabold uppercase tracking-wide text-white">
            {t("emailCta")}
          </button>
        </form>
      )}

      {testOn && (
        <form
          className="flex flex-col gap-2 rounded-xl border border-dashed border-line p-3"
          action={async (fd) => {
            "use server";
            await signIn("test-login", {
              email: String(fd.get("email") ?? ""),
              consent: fd.get("consent") === "on" ? "true" : "false",
              redirectTo,
            });
          }}
        >
          <div className="font-data text-[10px] font-bold uppercase tracking-wide text-muted">{t("testOnly")}</div>
          <input
            name="email"
            type="email"
            required
            defaultValue="runner@example.com"
            aria-label="Test email"
            className="min-h-11 rounded-lg border border-line bg-paper px-3 text-sm outline-none focus:border-pine"
          />
          <ConsentField label={t("consent")} />
          <button type="submit" className="font-data min-h-11 rounded-lg bg-asphalt text-sm font-bold uppercase tracking-wide text-white">
            {t("testCta")}
          </button>
        </form>
      )}

      {!googleOn && !emailOn && !testOn && (
        <p className="text-sm text-muted">{t("noProviders")}</p>
      )}

      <Link href="/" className="text-center text-xs font-semibold text-pine">
        {t("back")}
      </Link>
    </div>
  );
}

// GDPR alert-email consent, collected at signup (SECURITY.md). Defaults unchecked
// — explicit opt-in; can be changed later in Profile.
function ConsentField({ label }: { label: string }) {
  return (
    <label className="flex items-start gap-2 py-1 text-xs leading-relaxed text-muted">
      <input type="checkbox" name="consent" className="mt-0.5 h-4 w-4 accent-[var(--color-pine)]" />
      <span>{label}</span>
    </label>
  );
}
