import type { Courier, RouteStop } from "../types/shipment";

// Fixed named waypoints, normalized to a 0-1 map so the frontend can scale
// them to any viewBox. Warehouse/door are fixed endpoints; a random subset of
// the mid stops (in ascending x order, so the path still reads left-to-right)
// is chosen per shipment to satisfy the "random stops on the route" CoS.
const WAREHOUSE = { key: "warehouse", x: 0.06, y: 0.8 };
const YOUR_DOOR = { key: "your_door", x: 0.94, y: 0.8 };

const MID_STOPS = [
  { key: "stop_a", x: 0.22, y: 0.35 },
  { key: "stop_b", x: 0.38, y: 0.68 },
  { key: "stop_c", x: 0.55, y: 0.3 },
  { key: "stop_d", x: 0.68, y: 0.72 },
  { key: "stop_e", x: 0.8, y: 0.4 },
];

const MIN_MID_STOPS = 2;
const MAX_MID_STOPS = 4;

const COURIERS: Courier[] = [
  { name: "Marcus", vehicle: "Ford Transit Cargo Van 5" },
  { name: "Priya", vehicle: "Mercedes Sprinter Van" },
  { name: "Diego", vehicle: "Ram ProMaster" },
  { name: "Sarah", vehicle: "Chevrolet Express 2500" },
  { name: "Jordan", vehicle: "Freightliner Box Truck" },
  { name: "Elena", vehicle: "Isuzu NPR Box Truck" },
  { name: "Theo", vehicle: "Hino 268 Box Truck" },
  { name: "Nico", vehicle: "Rivian EDV 700" },
  { name: "Enzo", vehicle: "BrightDrop Zevo 600" },
  { name: "Giovanni", vehicle: "Ford F-550 Step Van" },
  { name: "Mateo", vehicle: "Morgan Olson Walk-In Van" },
  { name: "Zion", vehicle: "Peterbilt 220 Compact" },
  { name: "Kenji", vehicle: "Kenworth K270" },
  { name: "Amara", vehicle: "Volvo VNR Electric" },
  { name: "Santiago", vehicle: "Ford Transit Cargo Van 14" },
  { name: "Brooklyn", vehicle: "Ford Transit Cargo Van 23" },
];

export function pickCourier(): Courier {
  return COURIERS[Math.floor(Math.random() * COURIERS.length)];
}

function pickMidStops(): typeof MID_STOPS {
  const count = MIN_MID_STOPS + Math.floor(Math.random() * (MAX_MID_STOPS - MIN_MID_STOPS + 1));
  const shuffled = [...MID_STOPS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count).sort((a, b) => a.x - b.x);
}

// Distributes stop timestamps between shippedAt (warehouse) and
// estimatedDeliveryAt (your door), with a bit of jitter so stops don't land
// at perfectly even intervals.
export function generateRoute(shippedAt: Date, estimatedDeliveryAt: Date): RouteStop[] {
  const midStops = pickMidStops();
  const totalDurationMs = estimatedDeliveryAt.getTime() - shippedAt.getTime();
  const segmentCount = midStops.length + 1;

  const stops: RouteStop[] = [{ ...WAREHOUSE, label: "Warehouse", scheduledAt: shippedAt }];

  midStops.forEach((stop, index) => {
    const baseFraction = (index + 1) / segmentCount;
    const jitter = (Math.random() - 0.5) * 0.08;
    const fraction = Math.min(0.95, Math.max(0.05, baseFraction + jitter));

    stops.push({
      ...stop,
      label: `Stop ${index + 1}`,
      scheduledAt: new Date(shippedAt.getTime() + totalDurationMs * fraction),
    });
  });

  stops.push({ ...YOUR_DOOR, label: "Your door", scheduledAt: estimatedDeliveryAt });

  return stops;
}
