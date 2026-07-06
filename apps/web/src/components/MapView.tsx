"use client";

import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useTranslations } from "next-intl";
import type { FillProvenance, RegStatus } from "@stridecation/shared";
import { formatMoney, formatShortDate } from "@/lib/format";
import { LAND_FC } from "./worldLand";

export interface MapRace {
  slug: string;
  name: string;
  lat: number;
  lng: number;
  regStatus: RegStatus;
  currentPriceCents: number | null;
  currency: string;
  fillPct: number;
  fillProvenance: FillProvenance;
  date: string;
  timezone: string;
}

// Status → pin color (DESIGN_SYSTEM.md; signal orange = urgency/FILLING_FAST only).
const STATUS_COLOR: Record<RegStatus, string> = {
  OPEN: "#1E9E63",
  FILLING_FAST: "#E8430F",
  LOTTERY_OPEN: "#2547F4",
  LOTTERY_CLOSED: "#8B8F85",
  OPENS_SOON: "#C07C04",
  SOLD_OUT: "#8B8F85",
  CANCELLED: "#8B8F85",
};

const PROV_KEY: Record<FillProvenance, string> = {
  REPORTED: "provReported",
  ESTIMATED: "provEstimated",
  INFERRED: "provInferred",
  CROWDSOURCED: "provCrowdsourced",
};

// Branded flat basemap: paper land on a muted field, no tiles. No symbol/text
// layers, so no glyph server is needed (pin labels are HTML markers).
const BRAND_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  // No `glyphs`/`sprite`: there are no symbol/text or icon layers (pin labels are
  // HTML markers), so omit them — setting glyphs to undefined fails validation.
  sources: { land: { type: "geojson", data: LAND_FC } },
  layers: [
    { id: "bg", type: "background", paint: { "background-color": "#DCE3DC" } },
    { id: "land", type: "fill", source: "land", paint: { "fill-color": "#F6F3EA", "fill-outline-color": "#C9CCBD" } },
  ],
};

// 3-letter destination code, prototype-style (Berlin → BER).
function code(city: string): string {
  return city.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase();
}

function fit(map: maplibregl.Map, races: MapRace[], animate: boolean) {
  const opts = { duration: animate ? 600 : 0 };
  if (races.length === 1) {
    map.flyTo({ center: [races[0].lng, races[0].lat], zoom: 4, ...opts });
  } else if (races.length > 1) {
    const b = new maplibregl.LngLatBounds();
    for (const r of races) b.extend([r.lng, r.lat]);
    map.fitBounds(b, { padding: 48, maxZoom: 5, ...opts });
  }
}

export function MapView({ races }: { races: MapRace[] }) {
  const t = useTranslations("legend");
  const tMap = useTranslations("map");
  const tFill = useTranslations("fill");
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const loadedRef = useRef(false);
  const racesRef = useRef(races);

  // Render (or re-render) the labeled pin markers for the current race set.
  // Closes over the (stable) translation fns; called only from effects.
  function renderMarkers(map: maplibregl.Map, list: MapRace[]) {
    for (const m of markersRef.current) m.remove();
    markersRef.current = [];
    const tm = tMap;
    const tf = tFill;
    for (const r of list) {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "sc-pin";
      el.setAttribute("data-testid", "map-marker");
      el.setAttribute("data-slug", r.slug);
      el.setAttribute("aria-label", `${r.name}, ${formatMoney(r.currentPriceCents ?? null, r.currency)}`);
      el.innerHTML = `<span class="sc-pin-dot" style="background:${STATUS_COLOR[r.regStatus] ?? "#1E9E63"}"></span><span class="sc-pin-label">${code(r.name)} · ${formatMoney(r.currentPriceCents ?? null, r.currency)}</span>`;

      const prov = r.fillProvenance && r.fillProvenance !== "REPORTED" ? ` · ${tf(PROV_KEY[r.fillProvenance])}` : "";
      const sub = `${formatShortDate(r.date, r.timezone)} · ${formatMoney(r.currentPriceCents ?? null, r.currency)} ${tm("entry")} · ${tm("full", { pct: r.fillPct })}${prov}`;
      const html = `<div style="font-family:system-ui;min-width:160px">
          <div style="font-family:Georgia,serif;font-weight:600;font-size:15px;color:#1E2124">${r.name}</div>
          <div style="font-size:12px;color:#5D6158;margin:2px 0 8px">${sub}</div>
          <a href="/races/${r.slug}" style="display:inline-block;background:#1E2124;color:#fff;font-weight:700;font-size:12px;padding:7px 12px;border-radius:8px;text-decoration:none">${tm("open")}</a>
        </div>`;
      const popup = new maplibregl.Popup({ closeButton: true, offset: 14 }).setHTML(html);
      const marker = new maplibregl.Marker({ element: el, anchor: "bottom" }).setLngLat([r.lng, r.lat]).setPopup(popup).addTo(map);
      markersRef.current.push(marker);
    }
  }

  // Init once.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: BRAND_STYLE,
      center: [10, 25],
      zoom: 1,
      attributionControl: false, // no external tiles → nothing to attribute; no zoom chrome
      dragRotate: false,
    });
    mapRef.current = map;
    map.on("load", () => {
      loadedRef.current = true;
      renderMarkers(map, racesRef.current);
      fit(map, racesRef.current, false);
      containerRef.current?.setAttribute("data-map-ready", "true");
    });
    return () => {
      for (const m of markersRef.current) m.remove();
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
      loadedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- init once; racesRef/fnsRef stay current
  }, []);

  // Filter/region changes: re-place markers and fly to the new set.
  useEffect(() => {
    racesRef.current = races;
    const map = mapRef.current;
    if (!map || !loadedRef.current) return;
    renderMarkers(map, races);
    fit(map, races, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- renderMarkers reads current refs
  }, [races]);

  return (
    <div className="px-4 pb-4">
      <style>{`
        .sc-pin { display:flex; align-items:center; gap:5px; background:transparent; border:none; cursor:pointer; padding:0; }
        .sc-pin-dot { width:13px; height:13px; border-radius:50%; border:2px solid #fff; box-shadow:0 1px 3px rgba(0,0,0,.35); flex:0 0 auto; }
        .sc-pin-label { font-family:var(--font-barlow),system-ui,sans-serif; font-weight:800; font-size:11px; letter-spacing:.06em; color:#1E2124; text-shadow:0 0 3px #F6F3EA,0 0 3px #F6F3EA,0 0 3px #F6F3EA; white-space:nowrap; }
      `}</style>
      <div
        ref={containerRef}
        role="application"
        aria-label="Race map"
        data-race-count={races.length}
        className="h-[330px] w-full overflow-hidden rounded-2xl border border-line"
        style={{ background: "#DCE3DC" }}
      />
      <div className="mt-2 flex flex-wrap gap-3">
        {(
          [
            ["open", STATUS_COLOR.OPEN],
            ["fillingFast", STATUS_COLOR.FILLING_FAST],
            ["lottery", STATUS_COLOR.LOTTERY_OPEN],
            ["soon", STATUS_COLOR.OPENS_SOON],
            ["closed", STATUS_COLOR.LOTTERY_CLOSED],
          ] as const
        ).map(([key, color]) => (
          <span key={key} className="flex items-center gap-1 text-[10.5px] font-semibold text-muted">
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: color }} />
            {t(key)}
          </span>
        ))}
      </div>
    </div>
  );
}
