export interface Point {
  x: number;
  y: number;
}

// The backend generates 2-6 route stops (not a fixed number), so the old
// hand-drawn 5-point bezier curve can't work anymore. This draws a smooth
// curve through however many points it's given, using the standard
// Catmull-Rom -> cubic Bezier conversion (tension = 1/6). Endpoints are
// clamped so the first/last segments still curve naturally instead of
// reaching for an out-of-bounds neighbor.
export function catmullRomToBezierPath(points: Point[]): string {
  if (points.length < 2) return "";
  if (points.length === 2) {
    return `M ${points[0].x},${points[0].y} L ${points[1].x},${points[1].y}`;
  }

  const path = [`M ${points[0].x},${points[0].y}`];

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;

    path.push(`C ${c1x},${c1y} ${c2x},${c2y} ${p2.x},${p2.y}`);
  }

  return path.join(" ");
}

// The backend sends stop coordinates normalized to 0-1 so any frontend can
// scale them to its own map size. This maps them into the SVG viewBox.
export function scaleStop(stop: { x: number; y: number }, viewBoxWidth: number, viewBoxHeight: number): Point {
  return { x: stop.x * viewBoxWidth, y: stop.y * viewBoxHeight };
}
