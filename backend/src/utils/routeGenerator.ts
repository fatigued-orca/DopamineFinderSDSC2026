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
  { key: "stop_e", x: 0.75, y: 0.4 },
  { key: "stop_f", x: 0.9, y: 0.6 },

];

const MIN_MID_STOPS = 4;
const MAX_MID_STOPS = 6;

// Mid stops are picked from MID_STOPS' fixed x positions above, which aren't
// evenly spaced and can land right next to warehouse/your_door (e.g. stop_f
// at 0.9 vs your_door at 0.94) — close enough for their map labels to
// overlap. So the x each mid stop actually renders at is recomputed here:
// warehouse/your_door keep a margin bigger than any gap between mid stops,
// and the mid stops themselves are spread evenly across what's left.
const MID_STOP_X_MARGIN = 0.19;

const COURIERS: Courier[] = [
  { name: "Marcus", vehicle: "Ford Transit Cargo Van 5", rating: 4.92, deliveryCount: 412 },
  { name: "Priya", vehicle: "Mercedes Sprinter Van", rating: 4.98, deliveryCount: 587 },
  { name: "Diego", vehicle: "Ram ProMaster", rating: 4.85, deliveryCount: 233 },
  { name: "Sarah", vehicle: "Chevrolet Express 2500", rating: 4.99, deliveryCount: 764 },
  { name: "Jordan", vehicle: "Freightliner Box Truck", rating: 4.7, deliveryCount: 129 },
  { name: "Elena", vehicle: "Isuzu NPR Box Truck", rating: 4.88, deliveryCount: 356 },
  { name: "Theo", vehicle: "Hino 268 Box Truck", rating: 4.65, deliveryCount: 98 },
  { name: "Nico", vehicle: "Rivian EDV 700", rating: 4.95, deliveryCount: 621 },
  { name: "Enzo", vehicle: "BrightDrop Zevo 600", rating: 4.9, deliveryCount: 445 },
  { name: "Giovanni", vehicle: "Ford F-550 Step Van", rating: 4.78, deliveryCount: 187 },
  { name: "Mateo", vehicle: "Morgan Olson Walk-In Van", rating: 4.83, deliveryCount: 302 },
  { name: "Zion", vehicle: "Peterbilt 220 Compact", rating: 4.71, deliveryCount: 145 },
  { name: "Kenji", vehicle: "Kenworth K270", rating: 4.94, deliveryCount: 512 },
  { name: "Amara", vehicle: "Volvo VNR Electric", rating: 4.97, deliveryCount: 678 },
  { name: "Santiago", vehicle: "Ford Transit Cargo Van 14", rating: 4.89, deliveryCount: 389 },
  { name: "Brooklyn", vehicle: "Ford Transit Cargo Van 23", rating: 4.93, deliveryCount: 456 },
];

export function pickCourier(): Courier {
  return COURIERS[Math.floor(Math.random() * COURIERS.length)];
}

const TRACKING_NUMBER_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789"; // no I/O — avoids look-alike confusion

// Carrier-style tracking code, e.g. "DPMN-4F8K2N7XQ1". Collisions are caught by
// the schema's unique index; at this volume they're not worth pre-checking for.
export function generateTrackingNumber(): string {
  let code = "";
  for (let i = 0; i < 10; i += 1) {
    code += TRACKING_NUMBER_CHARS[Math.floor(Math.random() * TRACKING_NUMBER_CHARS.length)];
  }
  return `DPMN-${code}`;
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

  const xStart = WAREHOUSE.x + MID_STOP_X_MARGIN;
  const xEnd = YOUR_DOOR.x - MID_STOP_X_MARGIN;

  midStops.forEach((stop, index) => {
    const baseFraction = (index + 1) / segmentCount;
    const jitter = (Math.random() - 0.5) * 0.08;
    const fraction = Math.min(0.95, Math.max(0.05, baseFraction + jitter));
    const x = xStart + (index / (midStops.length - 1)) * (xEnd - xStart);

    stops.push({
      ...stop,
      x,
      label: `Stop ${index + 1}`,
      scheduledAt: new Date(shippedAt.getTime() + totalDurationMs * fraction),
    });
  });

  stops.push({ ...YOUR_DOOR, label: "Your door", scheduledAt: estimatedDeliveryAt });

  return stops;
}
