"use client";

import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useTranslations } from "next-intl";
import type { RegStatus } from "@stridecation/shared";
import { formatMoney, formatShortDate } from "@/lib/format";

export interface MapRace {
  slug: string;
  name: string;
  lat: number;
  lng: number;
  regStatus: RegStatus;
  currentPriceCents: number | null;
  currency: string;
  fillPct: number;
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

// Cluster only once a viewport would actually crowd (plan: "cluster past 20").
const CLUSTER_THRESHOLD = 20;

function styleUrl(): string {
  const key = process.env.NEXT_PUBLIC_MAPTILER_KEY;
  return key
    ? `https://api.maptiler.com/maps/streets-v2/style.json?key=${key}`
    : "https://demotiles.maplibre.org/style.json";
}

function toFeatureCollection(races: MapRace[]): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: races.map((r) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: [r.lng, r.lat] },
      properties: { ...r },
    })),
  };
}

function fit(map: maplibregl.Map, races: MapRace[], animate: boolean) {
  if (races.length === 1) {
    map.flyTo({ center: [races[0].lng, races[0].lat], zoom: 5, duration: animate ? 600 : 0 });
  } else if (races.length > 1) {
    const b = new maplibregl.LngLatBounds();
    for (const r of races) b.extend([r.lng, r.lat]);
    map.fitBounds(b, { padding: 56, maxZoom: 6, duration: animate ? 600 : 0 });
  }
}

export function MapView({ races }: { races: MapRace[] }) {
  const t = useTranslations("legend");
  const tMap = useTranslations("map");
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const loadedRef = useRef(false);
  // Whether clustering is enabled is fixed at source creation; base it on the
  // initial set (filters only ever narrow it).
  const clusteredRef = useRef(races.length > CLUSTER_THRESHOLD);
  // Captured once for the init-only effect (racesRef is read only at mount; the
  // [races] effect below drives all later updates). tMap is stable across renders.
  const racesRef = useRef(races);
  const tMapRef = useRef(tMap);

  // Init once (empty deps). Source data + camera are updated by the effect below.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const clustered = clusteredRef.current;
    const initialRaces = racesRef.current;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: styleUrl(),
      center: [10, 30],
      zoom: 1,
      attributionControl: { compact: true },
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

    map.on("load", () => {
      map.addSource("races", {
        type: "geojson",
        cluster: clustered,
        clusterMaxZoom: 6,
        clusterRadius: 44,
        data: toFeatureCollection(initialRaces),
      });

      if (clustered) {
        map.addLayer({
          id: "clusters",
          type: "circle",
          source: "races",
          filter: ["has", "point_count"],
          paint: {
            "circle-color": "#1C5B48",
            "circle-radius": ["step", ["get", "point_count"], 16, 10, 22, 25, 30],
            "circle-stroke-width": 2,
            "circle-stroke-color": "#fff",
          },
        });
        map.addLayer({
          id: "cluster-count",
          type: "symbol",
          source: "races",
          filter: ["has", "point_count"],
          layout: { "text-field": ["get", "point_count_abbreviated"], "text-size": 13 },
          paint: { "text-color": "#fff" },
        });
        map.on("click", "clusters", async (e) => {
          const f = map.queryRenderedFeatures(e.point, { layers: ["clusters"] })[0];
          const src = map.getSource("races") as maplibregl.GeoJSONSource;
          const zoom = await src.getClusterExpansionZoom(f.properties?.cluster_id);
          map.easeTo({ center: (f.geometry as GeoJSON.Point).coordinates as [number, number], zoom });
        });
      }

      map.addLayer({
        id: "race-pin",
        type: "circle",
        source: "races",
        filter: clustered ? ["!", ["has", "point_count"]] : ["all"],
        paint: {
          "circle-radius": 8,
          "circle-stroke-width": 2,
          "circle-stroke-color": "#fff",
          "circle-color": [
            "match",
            ["get", "regStatus"],
            "OPEN", STATUS_COLOR.OPEN,
            "FILLING_FAST", STATUS_COLOR.FILLING_FAST,
            "LOTTERY_OPEN", STATUS_COLOR.LOTTERY_OPEN,
            "LOTTERY_CLOSED", STATUS_COLOR.LOTTERY_CLOSED,
            "OPENS_SOON", STATUS_COLOR.OPENS_SOON,
            "SOLD_OUT", STATUS_COLOR.SOLD_OUT,
            "CANCELLED", STATUS_COLOR.CANCELLED,
            "#1E9E63",
          ],
        },
      });

      // Popup mini-card → open detail. All labels via the catalog.
      map.on("click", "race-pin", (e) => {
        const f = e.features?.[0];
        if (!f) return;
        const p = f.properties as unknown as MapRace;
        const coords = (f.geometry as GeoJSON.Point).coordinates as [number, number];
        const price = formatMoney(p.currentPriceCents ?? null, p.currency);
        const tm = tMapRef.current;
        const sub = `${formatShortDate(p.date, p.timezone)} · ${price} ${tm("entry")} · ${tm("full", { pct: p.fillPct })}`;
        const html = `<div style="font-family:system-ui;min-width:160px">
            <div style="font-family:Georgia,serif;font-weight:600;font-size:15px;color:#1E2124">${p.name}</div>
            <div style="font-size:12px;color:#5D6158;margin:2px 0 8px">${sub}</div>
            <a href="/races/${p.slug}" style="display:inline-block;background:#1E2124;color:#fff;font-weight:700;font-size:12px;padding:7px 12px;border-radius:8px;text-decoration:none">${tm("open")}</a>
          </div>`;
        new maplibregl.Popup({ closeButton: true, offset: 12 }).setLngLat(coords).setHTML(html).addTo(map);
      });
      const interactive = clustered ? ["clusters", "race-pin"] : ["race-pin"];
      for (const layer of interactive) {
        map.on("mouseenter", layer, () => (map.getCanvas().style.cursor = "pointer"));
        map.on("mouseleave", layer, () => (map.getCanvas().style.cursor = ""));
      }

      loadedRef.current = true;
      fit(map, racesRef.current, false);
      containerRef.current?.setAttribute("data-map-ready", "true");
    });

    return () => {
      map.remove();
      mapRef.current = null;
      loadedRef.current = false;
    };
  }, []);

  // Region/filter changes: update the source and fly to the new set (no re-init).
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loadedRef.current) return;
    const src = map.getSource("races") as maplibregl.GeoJSONSource | undefined;
    if (!src) return;
    src.setData(toFeatureCollection(races));
    fit(map, races, true);
  }, [races]);

  return (
    <div className="px-4 pb-4">
      <div
        ref={containerRef}
        role="application"
        aria-label="Race map"
        data-race-count={races.length}
        className="h-[330px] w-full overflow-hidden rounded-2xl border border-line"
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
