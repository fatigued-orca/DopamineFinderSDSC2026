import type { RouteStop, ShipmentStatus } from "../types/shipment";

export interface ShipmentProgress {
  status: ShipmentStatus;
  currentStopKey: string;
  position: { x: number; y: number };
}

// derived from now vs the route's scheduled timestamps
// route must be sorted chronologically
// (generateRoute guarantees this) and have at least 2 stops
export function computeShipmentProgress(route: RouteStop[], now: Date): ShipmentProgress {
  const nowMs = now.getTime();
  const first = route[0];
  const last = route[route.length - 1];

  if (nowMs <= first.scheduledAt.getTime()) {
    return { status: "order_placed", currentStopKey: first.key, position: { x: first.x, y: first.y } };
  }

  if (nowMs >= last.scheduledAt.getTime()) {
    return { status: "delivered", currentStopKey: last.key, position: { x: last.x, y: last.y } };
  }

  let segmentStart = first;
  let segmentEnd = last;

  for (let i = 0; i < route.length - 1; i += 1) {
    const a = route[i];
    const b = route[i + 1];

    if (nowMs >= a.scheduledAt.getTime() && nowMs <= b.scheduledAt.getTime()) {
      segmentStart = a;
      segmentEnd = b;
      break;
    }
  }

  const segmentDurationMs = segmentEnd.scheduledAt.getTime() - segmentStart.scheduledAt.getTime();
  const elapsedMs = nowMs - segmentStart.scheduledAt.getTime();
  const fraction = segmentDurationMs === 0 ? 1 : elapsedMs / segmentDurationMs;

  const position = {
    x: segmentStart.x + (segmentEnd.x - segmentStart.x) * fraction,
    y: segmentStart.y + (segmentEnd.y - segmentStart.y) * fraction,
  };

  const status: ShipmentStatus = segmentEnd === last ? "out_for_delivery" : "shipped";

  return { status, currentStopKey: segmentStart.key, position };
}
