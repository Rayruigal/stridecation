"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Scene } from "./Scene";

// The one follow model (DESIGN_SYSTEM.md): Follow = saved to My Races + alerts on.
// Optimistic; anonymous users are routed to sign-in with a return path. On a new
// follow, the celebration toast slides up (respects prefers-reduced-motion).
export function FollowButton({
  editionId,
  slug,
  city,
  initialFollowing,
  isAuthed,
}: {
  editionId: string;
  slug: string;
  city: string;
  initialFollowing: boolean;
  isAuthed: boolean;
}) {
  const t = useTranslations("detail");
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [toast, setToast] = useState(false);
  const [, startTransition] = useTransition();

  async function toggle() {
    if (!isAuthed) {
      router.push(`/signin?callbackUrl=/races/${slug}`);
      return;
    }
    const next = !following;
    setFollowing(next); // optimistic
    try {
      const res = await fetch(`/api/editions/${editionId}/follow`, { method: next ? "POST" : "DELETE" });
      if (!res.ok) throw new Error(String(res.status));
      if (next) setToast(true);
      startTransition(() => router.refresh());
    } catch {
      setFollowing(!next); // revert on failure
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={following}
        className={
          "font-data mt-1 block min-h-12 w-full rounded-[14px] py-4 text-center text-[15px] font-extrabold uppercase tracking-[0.06em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine " +
          (following ? "border-[1.5px] border-pine bg-paper text-pine" : "bg-pine text-white")
        }
      >
        {following ? `✓ ${t("following")}` : t("follow")}
      </button>
      {toast && <FollowToast slug={slug} city={city} onDone={() => setToast(false)} />}
    </>
  );
}

function FollowToast({ slug, city, onDone }: { slug: string; city: string; onDone: () => void }) {
  const t = useTranslations("detail");
  useEffect(() => {
    const id = setTimeout(onDone, 3000);
    return () => clearTimeout(id);
  }, [onDone]);
  return (
    <div
      role="status"
      className="fixed inset-x-3 bottom-4 z-50 mx-auto max-w-[406px] overflow-hidden rounded-2xl shadow-[0_14px_36px_rgba(30,33,36,.35)] motion-safe:animate-[toastIn_.35s_ease]"
    >
      <Scene slug={slug} height={72}>
        <div
          className="absolute inset-0 flex items-center px-4"
          style={{ background: "linear-gradient(to right, rgba(20,22,24,.5), rgba(20,22,24,.1))" }}
        >
          <div>
            <div className="font-serif text-xl font-semibold text-white [text-shadow:0_1px_8px_rgba(20,22,24,.45)]">
              {t("toastTitle", { city })}
            </div>
            <div className="text-xs text-white/90 [text-shadow:0_1px_6px_rgba(20,22,24,.5)]">{t("toastSub")}</div>
          </div>
        </div>
      </Scene>
    </div>
  );
}
