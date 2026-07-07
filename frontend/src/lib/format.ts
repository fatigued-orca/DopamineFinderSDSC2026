import { format } from "date-fns";

export function formatDayMonth(iso: string): string {
  return format(new Date(iso), "EEE, MMM d");
}

export function formatDateTime(iso: string): string {
  return format(new Date(iso), "MMM d, h:mm a");
}

export function daysAway(iso: string): number {
  return Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / (24 * 60 * 60 * 1000)));
}

// The backend only calculates a single estimatedDeliveryAt instant, not a
// window. Rather than showing a fixed clock range unrelated to the real
// date, this derives an honest window centered on the real estimate.
export function formatDeliveryWindow(estimatedDeliveryAtIso: string): string {
  const estimate = new Date(estimatedDeliveryAtIso);
  const twoHoursMs = 2 * 60 * 60 * 1000;
  const start = new Date(estimate.getTime() - twoHoursMs);
  const end = new Date(estimate.getTime() + twoHoursMs);
  return `${format(start, "h:mm a")} – ${format(end, "h:mm a")}`;
}
