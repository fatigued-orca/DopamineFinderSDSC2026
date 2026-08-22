export interface RoofSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  tone: "roofA" | "roofB" | "roofC";
}

export interface TreeSpec {
  cx: number;
  cy: number;
  r: number;
  tone: "dark" | "light";
}

export interface MapDecoration {
  id: string;
  terrainPatches: { d: string; tone: "landOpen" | "terrainAccent"; opacity: number }[];
  rooftops: RoofSpec[];
  treeClusters: TreeSpec[][];
}

// Same hashString this repo's other map generation (lib/streetNetwork.ts)
// uses — kept local rather than shared since decoration-pick is a single
// hash draw, not a full seeded-random stream.
function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

export const MAP_DECORATIONS: MapDecoration[] = [
  {
    id: "riverside",
    terrainPatches: [
      { d: "M 10,182 C 60,140 180,150 240,182 Z", tone: "landOpen", opacity: 0.35 },
      { d: "M 480,8 C 520,40 620,30 650,60 L 650,8 Z", tone: "terrainAccent", opacity: 0.3 },
      { d: "M 320,8 C 360,30 340,55 390,60 C 430,64 420,20 460,8 Z", tone: "terrainAccent", opacity: 0.25 },
    ],
    rooftops: [
      { x: 40, y: 20, w: 16, h: 10, rot: -8, tone: "roofA" },
      { x: 70, y: 26, w: 14, h: 9, rot: 5, tone: "roofB" },
      { x: 100, y: 18, w: 15, h: 10, rot: -3, tone: "roofC" },
      { x: 150, y: 150, w: 16, h: 10, rot: 10, tone: "roofA" },
      { x: 180, y: 160, w: 14, h: 9, rot: -6, tone: "roofB" },
      { x: 380, y: 30, w: 15, h: 10, rot: 4, tone: "roofC" },
      { x: 410, y: 22, w: 16, h: 9, rot: -5, tone: "roofA" },
      { x: 440, y: 150, w: 14, h: 10, rot: 8, tone: "roofB" },
      { x: 470, y: 158, w: 15, h: 9, rot: -4, tone: "roofC" },
      { x: 520, y: 20, w: 16, h: 10, rot: 6, tone: "roofA" },
      { x: 600, y: 140, w: 14, h: 9, rot: -7, tone: "roofB" },
      { x: 160, y: 90, w: 15, h: 10, rot: 3, tone: "roofC" },
    ],
    treeClusters: [
      [
        { cx: 560, cy: 28, r: 14, tone: "dark" },
        { cx: 582, cy: 20, r: 11, tone: "light" },
        { cx: 600, cy: 34, r: 12, tone: "dark" },
        { cx: 572, cy: 42, r: 9, tone: "light" },
        { cx: 595, cy: 50, r: 8, tone: "dark" },
      ],
      [
        { cx: 60, cy: 150, r: 13, tone: "dark" },
        { cx: 80, cy: 142, r: 10, tone: "light" },
        { cx: 95, cy: 158, r: 11, tone: "dark" },
        { cx: 48, cy: 162, r: 8, tone: "light" },
      ],
    ],
  },
  {
    id: "downtown-grid",
    terrainPatches: [
      { d: "M 10,8 C 80,20 120,60 60,90 C 20,105 10,60 10,8 Z", tone: "terrainAccent", opacity: 0.25 },
      { d: "M 500,150 C 560,140 620,170 650,182 L 500,182 Z", tone: "landOpen", opacity: 0.3 },
    ],
    rooftops: [
      { x: 60, y: 75, w: 15, h: 10, rot: -4, tone: "roofB" },
      { x: 90, y: 75, w: 14, h: 9, rot: 6, tone: "roofC" },
      { x: 165, y: 20, w: 16, h: 10, rot: -6, tone: "roofA" },
      { x: 165, y: 90, w: 15, h: 9, rot: 4, tone: "roofB" },
      { x: 165, y: 165, w: 14, h: 9, rot: -3, tone: "roofC" },
      { x: 290, y: 20, w: 16, h: 10, rot: 5, tone: "roofA" },
      { x: 290, y: 100, w: 15, h: 9, rot: -7, tone: "roofB" },
      { x: 300, y: 165, w: 14, h: 9, rot: 3, tone: "roofC" },
      { x: 410, y: 20, w: 16, h: 10, rot: -5, tone: "roofA" },
      { x: 410, y: 95, w: 15, h: 9, rot: 6, tone: "roofB" },
      { x: 420, y: 165, w: 14, h: 9, rot: -4, tone: "roofC" },
      { x: 460, y: 60, w: 16, h: 10, rot: 4, tone: "roofA" },
      { x: 520, y: 30, w: 15, h: 9, rot: -6, tone: "roofB" },
      { x: 540, y: 155, w: 14, h: 9, rot: 5, tone: "roofC" },
    ],
    treeClusters: [
      [
        { cx: 60, cy: 25, r: 10, tone: "dark" },
        { cx: 75, cy: 18, r: 8, tone: "light" },
        { cx: 45, cy: 18, r: 7, tone: "dark" },
      ],
    ],
  },
  {
    id: "harborline",
    terrainPatches: [
      { d: "M 400,8 C 460,20 500,10 540,8 Z", tone: "terrainAccent", opacity: 0.25 },
      { d: "M 10,8 C 60,25 100,15 150,8 Z", tone: "landOpen", opacity: 0.25 },
    ],
    rooftops: [
      { x: 40, y: 140, w: 15, h: 10, rot: -5, tone: "roofA" },
      { x: 70, y: 150, w: 14, h: 9, rot: 4, tone: "roofB" },
      { x: 90, y: 20, w: 16, h: 10, rot: -3, tone: "roofC" },
      { x: 160, y: 150, w: 15, h: 9, rot: 6, tone: "roofA" },
      { x: 250, y: 20, w: 14, h: 9, rot: -6, tone: "roofB" },
      { x: 330, y: 150, w: 16, h: 10, rot: 3, tone: "roofC" },
      { x: 460, y: 20, w: 15, h: 9, rot: -4, tone: "roofA" },
      { x: 540, y: 150, w: 14, h: 9, rot: 5, tone: "roofB" },
    ],
    treeClusters: [
      [
        { cx: 300, cy: 155, r: 15, tone: "dark" },
        { cx: 322, cy: 148, r: 12, tone: "light" },
        { cx: 340, cy: 162, r: 13, tone: "dark" },
        { cx: 312, cy: 168, r: 10, tone: "light" },
        { cx: 280, cy: 165, r: 9, tone: "dark" },
      ],
    ],
  },
];

// Independent hash stream from street/stop generation (lib/streetNetwork.ts)
// via the "#decor" suffix — same shipment always gets the same decoration
// flavor, decoupled from its (now infinitely-varied) street layout.
export function pickMapDecoration(trackingNumber: string): MapDecoration {
  return MAP_DECORATIONS[hashString(`${trackingNumber}#decor`) % MAP_DECORATIONS.length];
}
