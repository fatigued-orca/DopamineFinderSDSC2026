import { formatDateTime } from "./format";
import type { ShipmentStatus, ShipmentView } from "../types/shipment";

export interface TimelineStep {
  icon: "check" | "truck" | "circle";
  title: string;
  meta: string;
  status: "done" | "active" | "pending";
}

// The backend's 4-value status enum maps 1:1 onto the 4 rows the UI already
// shows, in order — so "how far along" is just an index comparison.
const STATUS_ORDER: ShipmentStatus[] = ["order_placed", "shipped", "out_for_delivery", "delivered"];

export function buildTimeline(shipment: ShipmentView): TimelineStep[] {
  const currentIndex = STATUS_ORDER.indexOf(shipment.status);

  const rows: Array<Pick<TimelineStep, "title" | "meta">> = [
    { title: "Order placed", meta: formatDateTime(shipment.placedAt) },
    { title: "Shipped from warehouse", meta: formatDateTime(shipment.shippedAt) },
    {
      title: "Out for delivery",
      meta:
        currentIndex === 2
          ? "On the way"
          : currentIndex > 2
            ? "Completed"
            : "Not yet out for delivery",
    },
    {
      title: "Delivered to your door",
      meta: shipment.deliveredAt
        ? formatDateTime(shipment.deliveredAt)
        : `Estimated ${formatDateTime(shipment.estimatedDeliveryAt)}`,
    },
  ];

  return rows.map((row, index) => ({
    ...row,
    status: index < currentIndex ? "done" : index === currentIndex ? "active" : "pending",
    icon: index < currentIndex ? "check" : index === currentIndex ? "truck" : "circle",
  }));
}
