"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

// Client-hydrated account link so the Discover page stays ISR-cacheable
// (ARCHITECTURE.md: public pages cacheable, personalization hydrates client-side).
// Reads the Auth.js session endpoint on mount.
export function AccountLink() {
  const t = useTranslations("myRaces");
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((s) => alive && setAuthed(Boolean(s?.user)))
      .catch(() => alive && setAuthed(false));
    return () => {
      alive = false;
    };
  }, []);

  // Render a spacer until known to avoid a flash of the wrong label.
  if (authed === null) return <span className="min-h-11" />;
  return (
    <Link
      href={authed ? "/my-races" : "/signin"}
      className="font-data flex min-h-11 items-center px-1 text-[11px] font-bold uppercase tracking-[0.12em] text-pine"
    >
      {authed ? t("nav") : t("navSignIn")}
    </Link>
  );
}
