const RESET_TIME_ZONE = "America/Los_Angeles";

// Returns the offset (ms) such that `instant.getTime() + offset` reproduces
// that instant's wall-clock time in `timeZone`, expressed as a UTC-epoch
// value. Deriving it from Intl (rather than a fixed UTC-8/UTC-7 constant)
// means DST transitions are handled automatically.
function getTimeZoneOffsetMs(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instant);

  const value: Record<string, string> = {};
  for (const part of parts) value[part.type] = part.value;

  const wallClockAsUtc = Date.UTC(
    Number(value.year),
    Number(value.month) - 1,
    Number(value.day),
    Number(value.hour) === 24 ? 0 : Number(value.hour),
    Number(value.minute),
    Number(value.second),
  );

  return wallClockAsUtc - instant.getTime();
}

// The next Sunday 12:00 AM in America/Los_Angeles, as a real instant. If
// "now" already is Sunday, that means today's midnight reset already
// happened, so the target rolls to next week's Sunday.
export function getNextSundayMidnightPacific(referenceDate: Date = new Date()): Date {
  let offset = getTimeZoneOffsetMs(referenceDate, RESET_TIME_ZONE);
  const nowInPacificAsUtc = new Date(referenceDate.getTime() + offset);

  const weekday = nowInPacificAsUtc.getUTCDay();
  const daysUntilSunday = ((7 - weekday) % 7) || 7;

  const targetWallClockAsUtc = Date.UTC(
    nowInPacificAsUtc.getUTCFullYear(),
    nowInPacificAsUtc.getUTCMonth(),
    nowInPacificAsUtc.getUTCDate() + daysUntilSunday,
    0,
    0,
    0,
    0,
  );

  // Refine once against a candidate instant near the target, since the
  // UTC offset for Pacific time can differ from "now" if a DST change
  // falls between now and next Sunday.
  let candidate = new Date(targetWallClockAsUtc - offset);
  offset = getTimeZoneOffsetMs(candidate, RESET_TIME_ZONE);
  candidate = new Date(targetWallClockAsUtc - offset);

  return candidate;
}

export function formatCountdown(msRemaining: number): string {
  const totalSeconds = Math.max(0, Math.floor(msRemaining / 1000));
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3_600);
  const minutes = Math.floor((totalSeconds % 3_600) / 60);
  const seconds = totalSeconds % 60;

  if (days >= 1) {
    return `${days}d ${hours}h ${minutes}m`;
  }

  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}
