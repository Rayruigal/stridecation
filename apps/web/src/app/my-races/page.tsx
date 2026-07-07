import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { auth, signOut } from "@/auth";
import { getMyRaces } from "@/lib/queries";
import { Scene } from "@/components/Scene";
import { DocChecklist } from "@/components/DocChecklist";
import { formatFullDate } from "@/lib/format";

// My Races (Phase 2). Auth-guarded. Followed editions as scene cards with day
// countdowns; doc progress summary (full checklist lands in slice 2).
export const dynamic = "force-dynamic";

export default async function MyRacesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin?callbackUrl=/my-races");
  const t = await getTranslations("myRaces");
  const races = await getMyRaces(session.user.id);

  return (
    <div>
      <div className="px-4 pt-3">
        <Link href="/" className="font-data flex min-h-9 items-center text-[11px] font-bold uppercase tracking-[0.12em] text-pine">
          ← {t("discover")}
        </Link>
      </div>
      <header className="flex items-end justify-between px-4 pb-2.5 pt-1">
        <div>
          <div className="font-data text-[11px] font-bold tracking-[0.18em] text-pine">{t("eyebrow")}</div>
          <h1 className="font-serif text-[34px] font-semibold leading-none text-asphalt">{t("title")}</h1>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/profile" className="font-data flex min-h-11 items-center text-xs font-bold uppercase tracking-wide text-pine">
            {t("profileLink")}
          </Link>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <button type="submit" className="font-data flex min-h-11 items-center text-xs font-bold uppercase tracking-wide text-muted">
              {t("signOut")}
            </button>
          </form>
        </div>
      </header>

      {races.length === 0 ? (
        <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
          <p className="text-sm leading-relaxed text-muted">{t("empty")}</p>
          <Link href="/" className="font-data min-h-11 rounded-full bg-pine px-6 py-3 text-sm font-bold uppercase tracking-wide text-white">
            {t("emptyCta")}
          </Link>
        </div>
      ) : (
        <div className="px-4 pb-4">
          {races.map((r) => (
            <div key={r.editionId} className="mb-3 overflow-hidden rounded-[18px] border border-line bg-paper">
              <Link href={`/races/${r.slug}`} className="block">
                <Scene slug={r.slug} height={100}>
                  <div className="absolute inset-0 flex items-end justify-between p-3.5" style={{ background: "linear-gradient(to top, rgba(20,22,24,.5), rgba(20,22,24,0) 60%)" }}>
                    <div>
                      <div className="font-serif text-[22px] font-semibold text-white [text-shadow:0_1px_8px_rgba(20,22,24,.45)]">{r.name}</div>
                      <div className="text-xs text-white/90 [text-shadow:0_1px_6px_rgba(20,22,24,.5)]">{formatFullDate(r.date, r.timezone)}</div>
                    </div>
                    <div className="text-center text-white [text-shadow:0_1px_8px_rgba(20,22,24,.5)]">
                      <div className="font-data text-[28px] font-extrabold leading-none">{r.daysToGo}</div>
                      <div className="text-[10px] uppercase tracking-[0.15em] opacity-90">{t("days")}</div>
                    </div>
                  </div>
                </Scene>
              </Link>
              {r.docsTotal > 0 ? (
                <DocChecklist docs={r.docs} timezone={r.timezone} code={r.city.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase()} />
              ) : (
                <div className="px-3.5 py-2.5 font-data text-[12px] font-bold uppercase tracking-wide text-muted">
                  {t("docsProgress", { done: r.docsDone, total: r.docsTotal })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
