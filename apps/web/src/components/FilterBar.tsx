"use client";

import { useTranslations } from "next-intl";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useTransition } from "react";
import type { Region } from "@stridecation/shared";

const REGIONS: Region[] = ["Europe", "North America", "South America", "Asia", "Africa", "Oceania"];
const MONTH_ABBR = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Client filter bar. State lives in the URL so the server component re-queries;
// filters compose. Search, month chips, region chips, and an open-reg toggle.
export function FilterBar({ availableMonths }: { availableMonths: number[] }) {
  const t = useTranslations("discover");
  const tRegion = useTranslations("regions");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [, startTransition] = useTransition();

  const setParam = useCallback(
    (key: string, value: string | null) => {
      const next = new URLSearchParams(params.toString());
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
      next.delete("cursor");
      startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
    },
    [params, pathname, router],
  );

  const month = params.get("month");
  const region = params.get("region");
  const openOnly = params.get("openOnly") === "true";
  const q = params.get("q") ?? "";

  return (
    <div>
      <input
        className="mx-4 mt-2 block w-[calc(100%-2rem)] rounded-xl border border-line bg-paper px-3.5 py-3 text-sm outline-none focus:border-pine"
        placeholder={t("searchPlaceholder")}
        defaultValue={q}
        aria-label={t("searchPlaceholder")}
        onChange={(e) => setParam("q", e.target.value)}
      />

      <div className="flex gap-1.5 overflow-x-auto px-4 pb-3 pt-2.5 [scrollbar-width:none]">
        <Chip active={!month} onClick={() => setParam("month", null)}>
          {t("anyMonth")}
        </Chip>
        {availableMonths.map((m) => (
          <Chip key={m} active={month === String(m)} onClick={() => setParam("month", String(m))}>
            {MONTH_ABBR[m - 1]}
          </Chip>
        ))}
      </div>

      <div className="flex gap-1.5 overflow-x-auto px-4 pb-3 [scrollbar-width:none]">
        <Chip active={!region} onClick={() => setParam("region", null)}>
          {t("regionAll")}
        </Chip>
        {REGIONS.map((r) => (
          <Chip key={r} active={region === r} onClick={() => setParam("region", r)}>
            {tRegion(r)}
          </Chip>
        ))}
        <Chip active={openOnly} onClick={() => setParam("openOnly", openOnly ? null : "true")}>
          {t("openRegOnly")}
        </Chip>
      </div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={
        "min-h-9 flex-none rounded-full border px-3.5 py-2 text-[12.5px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine " +
        (active ? "border-pine bg-pine text-white" : "border-line bg-paper text-ink2")
      }
    >
      {children}
    </button>
  );
}
