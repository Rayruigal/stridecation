// Illustrated destination scenes (SVG), ported from design/prototype-v2.jsx,
// re-keyed by race slug. A neutral dusk gradient is the fallback for races
// without a scene; photography can later replace the SVG via Scene's imageUrl.
export type SceneShape =
  | { t: "p"; f: string; pts: string }
  | { t: "c"; f: string; cx: number; cy: number; r: number }
  | { t: "r"; f: string; x: number; y: number; w: number; h: number };

export interface SceneDef {
  sky: [string, string];
  shapes: SceneShape[];
}

export const SCENES: Record<string, SceneDef> = {
  "berlin-marathon": {
    sky: ["#F5C983", "#E08657"],
    shapes: [
      { t: "p", f: "#55606B", pts: "0,140 0,105 30,105 30,90 55,90 55,110 90,110 90,95 120,95 120,140" },
      { t: "r", f: "#55606B", x: 198, y: 55, w: 5, h: 85 },
      { t: "c", f: "#55606B", cx: 200.5, cy: 52, r: 11 },
      { t: "p", f: "#55606B", pts: "250,140 250,100 280,100 280,85 310,85 310,105 350,105 350,92 400,92 400,140" },
    ],
  },
  "valencia-marathon": {
    sky: ["#FFD9A0", "#FF9E6B"],
    shapes: [
      { t: "c", f: "#FFF3D6", cx: 300, cy: 52, r: 22 },
      { t: "r", f: "#2E7E8F", x: 0, y: 96, w: 400, h: 44 },
      { t: "p", f: "#D9A96B", pts: "0,140 0,126 400,132 400,140" },
      { t: "p", f: "#6B5B4E", pts: "20,96 20,70 40,70 40,58 60,58 60,80 85,80 85,96" },
    ],
  },
  "zermatt-ultra-marathon": {
    sky: ["#A8C3E8", "#EAD9C4"],
    shapes: [
      { t: "p", f: "#4A6076", pts: "0,140 60,72 90,96 150,38 176,80 192,64 240,110 300,74 340,100 400,86 400,140" },
      { t: "p", f: "#F2F5F8", pts: "138,54 150,38 164,58 150,52" },
      { t: "p", f: "#33475C", pts: "0,140 80,106 160,126 260,100 400,120 400,140" },
    ],
  },
  "chicago-marathon": {
    sky: ["#C7D8EC", "#EBD9C8"],
    shapes: [
      { t: "p", f: "#4C5866", pts: "30,140 30,62 46,62 46,84 64,84 64,44 82,44 82,92 102,92 102,56 130,56 130,140" },
      { t: "p", f: "#66727F", pts: "230,140 230,78 252,78 252,58 274,58 274,96 300,96 300,70 330,70 330,140" },
      { t: "r", f: "#3E6E86", x: 0, y: 122, w: 400, h: 18 },
    ],
  },
  "tokyo-marathon": {
    sky: ["#F6C5C0", "#FDEDE4"],
    shapes: [
      { t: "c", f: "#E64545", cx: 88, cy: 44, r: 16 },
      { t: "p", f: "#6B7B99", pts: "118,140 200,48 284,140" },
      { t: "p", f: "#F6F1EC", pts: "180,72 200,48 222,72 200,66" },
      { t: "p", f: "#4E5A70", pts: "0,140 0,118 30,118 30,108 60,108 60,122 100,122 100,140" },
    ],
  },
  "cape-town-marathon": {
    sky: ["#FFD9A8", "#FF9A62"],
    shapes: [
      { t: "p", f: "#5A4A63", pts: "50,140 100,70 130,62 250,62 280,72 336,140" },
      { t: "p", f: "#37556B", pts: "0,140 0,128 400,118 400,140" },
    ],
  },
  "amsterdam-marathon": {
    sky: ["#D7E4EE", "#F2E9DC"],
    shapes: [
      { t: "p", f: "#7A5C48", pts: "40,140 40,74 56,58 72,74 72,140" },
      { t: "p", f: "#58656E", pts: "80,140 80,66 98,50 116,66 116,140" },
      { t: "p", f: "#8A5A50", pts: "124,140 124,80 140,66 156,80 156,140" },
      { t: "p", f: "#4E5A63", pts: "164,140 164,70 182,54 200,70 200,140" },
      { t: "p", f: "#6E5B4A", pts: "208,140 208,78 224,64 240,78 240,140" },
      { t: "r", f: "#4E6E75", x: 0, y: 124, w: 400, h: 16 },
    ],
  },
  "queenstown-marathon": {
    sky: ["#BFE0D8", "#EDF3EA"],
    shapes: [
      { t: "p", f: "#4C6B5E", pts: "0,140 70,58 130,110 200,44 260,104 330,68 400,140" },
      { t: "r", f: "#2E7E8F", x: 0, y: 116, w: 400, h: 24 },
    ],
  },
};
