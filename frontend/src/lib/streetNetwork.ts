import type { RouteStop } from "../types/shipment";

export interface Point {
  x: number;
  y: number;
}

export interface StreetNode {
  id: number;
  col: number;
  row: number;
  x: number;
  y: number;
}

export interface StreetEdge {
  a: number;
  b: number;
  length: number;
}

export interface StreetNetwork {
  nodes: StreetNode[];
  edges: StreetEdge[];
  adjacency: Map<number, { to: number; length: number }[]>;
}

export interface RoutePath {
  points: Point[];
  // stopPointIndex[i] = index into `points` where route[i] lands.
  stopPointIndex: number[];
}

// ── Seeded randomness ────────────────────────────────────────────────────────
// Each generation phase below gets its own independently-seeded stream (by
// suffixing the tracking number) so a change to how many random draws one
// phase makes can never silently shift another phase's results.
function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededRandom(key: string): () => number {
  return mulberry32(hashString(key));
}

// ── Grid ──────────────────────────────────────────────────────────────────────
// Safe zone matches what the hand-authored templates this replaces already
// used — inside the map card's rounded-corner clip and clear of label
// overhang above/below each stop marker.
const X_MIN = 45;
const X_MAX = 615;
const Y_MIN = 30;
const Y_MAX = 160;

// 8 columns is deliberate: interior columns 1-6 (6 slots) must exactly match
// the backend's max mid-stop count (MAX_MID_STOPS=6 in
// backend/src/utils/routeGenerator.ts) so every possible mid-stop count
// (4-6) can land on its own distinct column.
const COLS = 8;
const ROWS = 4;
const COL_SPACING = (X_MAX - X_MIN) / (COLS - 1);
const ROW_SPACING = (Y_MAX - Y_MIN) / (ROWS - 1);

const EXTRA_EDGE_PROBABILITY = 0.4;

function nodeId(col: number, row: number): number {
  return row * COLS + col;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

class UnionFind {
  private parent: number[];

  constructor(size: number) {
    this.parent = Array.from({ length: size }, (_, i) => i);
  }

  find(x: number): number {
    while (this.parent[x] !== x) {
      this.parent[x] = this.parent[this.parent[x]];
      x = this.parent[x];
    }
    return x;
  }

  union(a: number, b: number): boolean {
    const rootA = this.find(a);
    const rootB = this.find(b);
    if (rootA === rootB) return false;
    this.parent[rootA] = rootB;
    return true;
  }
}

function shuffle<T>(items: T[], rand: () => number): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Deterministic per tracking number so the same shipment always shows the
// same street layout across reloads/polls, without storing a choice
// anywhere. Guarantees full connectivity by construction (randomized
// spanning tree first, then extra edges layered on top) rather than
// generating a full grid and randomly dropping edges, which risks
// disconnecting nodes and would need a check-and-retry loop.
export function generateStreetNetwork(trackingNumber: string): StreetNetwork {
  const rand = seededRandom(`${trackingNumber}#graph`);

  const nodes: StreetNode[] = [];
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const baseX = X_MIN + col * COL_SPACING;
      const baseY = Y_MIN + row * ROW_SPACING;
      const x = clamp(baseX + (rand() - 0.5) * COL_SPACING * 0.5, X_MIN, X_MAX);
      const y = clamp(baseY + (rand() - 0.5) * ROW_SPACING * 0.4, Y_MIN, Y_MAX);
      nodes.push({ id: nodeId(col, row), col, row, x, y });
    }
  }

  const candidates: StreetEdge[] = [];
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const a = nodes[nodeId(col, row)];
      if (col + 1 < COLS) {
        const b = nodes[nodeId(col + 1, row)];
        candidates.push({ a: a.id, b: b.id, length: Math.hypot(b.x - a.x, b.y - a.y) });
      }
      if (row + 1 < ROWS) {
        const b = nodes[nodeId(col, row + 1)];
        candidates.push({ a: a.id, b: b.id, length: Math.hypot(b.x - a.x, b.y - a.y) });
      }
    }
  }

  const shuffled = shuffle(candidates, rand);
  const unionFind = new UnionFind(nodes.length);
  const treeEdges: StreetEdge[] = [];
  const leftoverEdges: StreetEdge[] = [];

  for (const edge of shuffled) {
    if (unionFind.union(edge.a, edge.b)) {
      treeEdges.push(edge);
    } else {
      leftoverEdges.push(edge);
    }
  }

  const extraEdges = leftoverEdges.filter(() => rand() < EXTRA_EDGE_PROBABILITY);
  const edges = [...treeEdges, ...extraEdges];

  const adjacency = new Map<number, { to: number; length: number }[]>();
  for (const node of nodes) adjacency.set(node.id, []);
  for (const edge of edges) {
    adjacency.get(edge.a)!.push({ to: edge.b, length: edge.length });
    adjacency.get(edge.b)!.push({ to: edge.a, length: edge.length });
  }

  return { nodes, edges, adjacency };
}

// Warehouse -> a random node in column 0, your door -> a random node in the
// last column, mid stops (always 4-6, per routeGenerator.ts) -> the same
// evenly-spaced-column formula the previous template system used, each at a
// random row. Every assigned node is guaranteed reachable from every other
// since generateStreetNetwork's graph is fully connected by construction.
export function assignRouteStops(route: RouteStop[], trackingNumber: string): number[] {
  const rand = seededRandom(`${trackingNumber}#stops`);
  const randomRow = () => Math.floor(rand() * ROWS);

  const midCount = route.length - 2;
  const midCols = Array.from({ length: midCount }, (_, i) => 1 + Math.round((i * 5) / (midCount - 1)));

  return route.map((_, i) => {
    if (i === 0) return nodeId(0, randomRow());
    if (i === route.length - 1) return nodeId(COLS - 1, randomRow());
    return nodeId(midCols[i - 1], randomRow());
  });
}

// Plain array-based Dijkstra — trivial at this scale (32 nodes, ~55 edges).
// Dijkstra rather than BFS because jittered edges aren't uniform length, so
// fewest-hops could pick a visually longer path than the shortest one.
export function findShortestPath(network: StreetNetwork, fromId: number, toId: number): number[] {
  const dist = new Map<number, number>();
  const prev = new Map<number, number>();
  const visited = new Set<number>();

  for (const node of network.nodes) dist.set(node.id, Infinity);
  dist.set(fromId, 0);

  while (visited.size < network.nodes.length) {
    let current = -1;
    let currentDist = Infinity;
    for (const node of network.nodes) {
      const d = dist.get(node.id)!;
      if (!visited.has(node.id) && d < currentDist) {
        current = node.id;
        currentDist = d;
      }
    }
    if (current === -1) break;
    visited.add(current);
    if (current === toId) break;

    for (const neighbor of network.adjacency.get(current) ?? []) {
      if (visited.has(neighbor.to)) continue;
      const candidate = currentDist + neighbor.length;
      if (candidate < dist.get(neighbor.to)!) {
        dist.set(neighbor.to, candidate);
        prev.set(neighbor.to, current);
      }
    }
  }

  const path: number[] = [toId];
  let step = toId;
  while (step !== fromId) {
    step = prev.get(step)!;
    path.push(step);
  }
  path.reverse();
  return path;
}

// Concatenates the stop-to-stop shortest paths into one continuous polyline,
// dropping each subsequent sub-path's first point (the shared joint with the
// previous stop) and tracking where each original route stop landed in the
// flattened array — used both for StopNode placement and for slicing out the
// courier's current sub-path (see pointAlongPath).
export function buildRoutePath(network: StreetNetwork, stopNodeIds: number[]): RoutePath {
  const points: Point[] = [];
  const stopPointIndex: number[] = [];

  points.push(toPoint(network, stopNodeIds[0]));
  stopPointIndex.push(0);

  for (let i = 1; i < stopNodeIds.length; i += 1) {
    const segment = findShortestPath(network, stopNodeIds[i - 1], stopNodeIds[i]);
    for (const id of segment.slice(1)) points.push(toPoint(network, id));
    stopPointIndex.push(points.length - 1);
  }

  return { points, stopPointIndex };
}

function toPoint(network: StreetNetwork, id: number): Point {
  const node = network.nodes[id];
  return { x: node.x, y: node.y };
}

// The route can legitimately backtrack over the same street — a stop that's
// a dead-end spur off a shared hub means the route has to go out and back
// over the same edge. Drawn as one continuous dasharray'd polyline, that
// backtrack's forward and backward passes land at different points in the
// dash cycle and often fill in each other's gaps, making that stretch look
// solid instead of dotted. SVG restarts the dash phase at the start of every
// subpath ("M"), so emitting one independent "M...L..." subpath per unique
// edge (deduplicating edges crossed more than once) keeps every edge dashed
// regardless of backtracking — a single <path> element's gradient fill still
// spans the whole route's bounding box, so the pink->orange sweep is
// unaffected by the split into multiple subpaths.
export function roadPathD(points: Point[]): string {
  const seenEdges = new Set<string>();
  const subpaths: string[] = [];

  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    const key = edgeKey(a, b);
    if (seenEdges.has(key)) continue;
    seenEdges.add(key);
    subpaths.push(`M ${a.x},${a.y} L ${b.x},${b.y}`);
  }

  return subpaths.join(" ");
}

function edgeKey(a: Point, b: Point): string {
  const [p, q] = a.x < b.x || (a.x === b.x && a.y <= b.y) ? [a, b] : [b, a];
  return `${p.x},${p.y}-${q.x},${q.y}`;
}

// Arc-length interpolation along a polyline — lets the courier dot glide
// turn-by-turn along the actual generated streets between its two flanking
// stops, instead of a straight line cutting across blocks.
export function pointAlongPath(points: Point[], fraction: number): Point {
  if (points.length === 1) return points[0];

  const segmentLengths: number[] = [];
  let totalLength = 0;
  for (let i = 0; i < points.length - 1; i += 1) {
    const length = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
    segmentLengths.push(length);
    totalLength += length;
  }

  if (totalLength === 0) return points[0];

  let target = clamp(fraction, 0, 1) * totalLength;
  for (let i = 0; i < segmentLengths.length; i += 1) {
    if (target <= segmentLengths[i] || i === segmentLengths.length - 1) {
      const segFraction = segmentLengths[i] === 0 ? 0 : target / segmentLengths[i];
      return {
        x: points[i].x + (points[i + 1].x - points[i].x) * segFraction,
        y: points[i].y + (points[i + 1].y - points[i].y) * segFraction,
      };
    }
    target -= segmentLengths[i];
  }

  return points[points.length - 1];
}
