"use client";

import { useTranslations } from "next-intl";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback } from "react";

// List | Map segmented control (DESIGN_SYSTEM.md). URL-driven via ?view=.
export function ViewToggle() {
  const t = useTranslations("discover");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const view = params.get("view") === "map" ? "map" : "list";

  const set = useCallback(
    (next: "list" | "map") => {
      const p = new URLSearchParams(window.location.search);
      if (next === "list") p.delete("view");
      else p.set("view", "map");
      router.replace(`${pathname}?${p.toString()}`, { scroll: false });
    },
    [pathname, router],
  );

  return (
    <div className="flex rounded-[10px] border border-line bg-[#EAE5D8] p-0.5">
      {(["list", "map"] as const).map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => set(v)}
          aria-pressed={view === v}
          className={
            "min-h-[34px] rounded-lg px-3.5 py-2 text-xs font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine " +
            (view === v ? "bg-paper text-asphalt shadow-sm" : "bg-transparent text-muted")
          }
        >
          {v === "list" ? t("viewList") : t("viewMap")}
        </button>
      ))}
    </div>
  );
}
