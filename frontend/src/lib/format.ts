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
// window, this derives an honest window centered on the real estimate
export function formatDeliveryWindow(estimatedDeliveryAtIso: string): string {
  const estimate = new Date(estimatedDeliveryAtIso);
  const twoHoursMs = 2 * 60 * 60 * 1000;
  const start = new Date(estimate.getTime() - twoHoursMs);
  const end = new Date(estimate.getTime() + twoHoursMs);
  return `${format(start, "h:mm a")} – ${format(end, "h:mm a")}`;
}

// yyyy-MM-dd / HH:mm read from a Date using its LOCAL fields (not UTC), so
// these round-trip correctly with native <input type="date"/"time"> values.
export function toDateInputValue(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function toTimeInputValue(date: Date): string {
  return format(date, "HH:mm");
}

// Building the Date from local y/m/d/h/m components (rather than parsing an
// ISO string) means it lands in whatever timezone the device is already in.
export function combineDateAndTime(dateValue: string, timeValue: string): Date | null {
  if (!dateValue || !timeValue) return null;

  const [year, month, day] = dateValue.split("-").map(Number);
  const [hours, minutes] = timeValue.split(":").map(Number);
  if ([year, month, day, hours, minutes].some((part) => Number.isNaN(part))) return null;

  return new Date(year, month - 1, day, hours, minutes);
}

export function getDeviceTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function formatTimeZoneAbbreviation(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", { timeZoneName: "short" }).formatToParts(date);
  return parts.find((part) => part.type === "timeZoneName")?.value ?? "";
}
