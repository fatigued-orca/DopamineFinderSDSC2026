import type { RouteStop } from "../types/shipment";

export interface RouteProgress {
  fromIndex: number;
  toIndex: number;
  fraction: number;
}

// Mirrors backend/src/utils/shipmentStatus.ts's segment-picking + fraction
// math (which stops "now" falls between, and how far along that segment),
// but runs client-side against the route's already-fetched scheduledAt
// timestamps purely to place the animated courier dot on the map — the
// server remains authoritative for shipment.status/currentStopKey, this is
// cosmetic only.
export function computeRouteProgress(route: RouteStop[], now: Date): RouteProgress {
  const nowMs = now.getTime();
  const lastIndex = route.length - 1;
  const firstMs = new Date(route[0].scheduledAt).getTime();
  const lastMs = new Date(route[lastIndex].scheduledAt).getTime();

  if (nowMs <= firstMs) {
    return { fromIndex: 0, toIndex: 0, fraction: 0 };
  }
  if (nowMs >= lastMs) {
    return { fromIndex: lastIndex, toIndex: lastIndex, fraction: 0 };
  }

  for (let i = 0; i < lastIndex; i += 1) {
    const aMs = new Date(route[i].scheduledAt).getTime();
    const bMs = new Date(route[i + 1].scheduledAt).getTime();

    if (nowMs >= aMs && nowMs <= bMs) {
      const segmentDurationMs = bMs - aMs;
      const fraction = segmentDurationMs === 0 ? 1 : (nowMs - aMs) / segmentDurationMs;
      return { fromIndex: i, toIndex: i + 1, fraction };
    }
  }

  return { fromIndex: lastIndex, toIndex: lastIndex, fraction: 0 };
}
