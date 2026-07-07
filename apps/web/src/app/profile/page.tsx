import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { profilePatchSchema } from "@stridecation/shared";
import { auth } from "@/auth";
import { getProfile, updateProfile } from "@/lib/queries";

// Profile (Phase 2): home airport (feeds the trip-estimate footnote) + explicit
// GDPR alert-email consent (SECURITY.md — separate from transactional auth email).
export const dynamic = "force-dynamic";

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin?callbackUrl=/profile");
  const t = await getTranslations("profile");
  const tMy = await getTranslations("myRaces");
  const profile = await getProfile(session.user.id);
  const saved = (await searchParams).saved === "1";

  async function save(formData: FormData) {
    "use server";
    const s = await auth();
    if (!s?.user?.id) return;
    const parsed = profilePatchSchema.safeParse({
      homeAirport: (formData.get("homeAirport") as string)?.toUpperCase() || undefined,
      consentEmailAlerts: formData.get("consentEmailAlerts") === "on",
    });
    if (parsed.success) await updateProfile(s.user.id, parsed.data);
    redirect("/profile?saved=1");
  }

  return (
    <div className="p-6">
      <Link href="/" className="font-data mb-2 flex min-h-9 items-center text-[11px] font-bold uppercase tracking-[0.12em] text-pine">
        ← {tMy("discover")}
      </Link>
      <div className="font-data text-[11px] font-bold tracking-[0.18em] text-pine">{t("eyebrow")}</div>
      <h1 className="mb-4 font-serif text-3xl font-semibold text-asphalt">{t("title")}</h1>
      {saved && (
        <div className="mb-4 rounded-lg border border-[#CBDDD2] bg-pineSoft px-3 py-2 text-sm font-semibold text-pine">
          ✓ {tMy("saved")}
        </div>
      )}

      <form action={save} className="flex flex-col gap-5">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-asphalt">{t("homeAirport")}</span>
          <span className="text-xs text-muted">{t("homeAirportHelp")}</span>
          <input
            name="homeAirport"
            defaultValue={profile?.homeAirport ?? ""}
            maxLength={3}
            placeholder="LHR"
            className="min-h-11 w-28 rounded-lg border border-line bg-paper px-3 text-sm uppercase tracking-widest outline-none focus:border-pine"
          />
        </label>

        <label className="flex items-start gap-2.5">
          <input
            type="checkbox"
            name="consentEmailAlerts"
            defaultChecked={profile?.consentEmailAlerts ?? false}
            className="mt-0.5 h-5 w-5 accent-[var(--color-pine)]"
          />
          <span className="text-sm leading-relaxed text-ink2">{t("consent")}</span>
        </label>

        <div className="flex gap-3">
          <button type="submit" className="font-data min-h-11 rounded-xl bg-pine px-5 text-sm font-extrabold uppercase tracking-wide text-white">
            {t("save")}
          </button>
          <Link href="/my-races" className="font-data flex min-h-11 items-center text-sm font-bold uppercase tracking-wide text-muted">
            {t("cancel")}
          </Link>
        </div>
      </form>
    </div>
  );
}
