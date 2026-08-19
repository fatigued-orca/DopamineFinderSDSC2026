import { useEffect, useState } from "react";
import { formatCountdown, getNextSundayMidnightPacific } from "../lib/pacificCountdown";

// Ticks once a second toward the next Sunday 12:00 AM America/Los_Angeles,
// re-targeting automatically once that instant passes.
export function useSundayResetCountdown(): string {
  const [target, setTarget] = useState(() => getNextSundayMidnightPacific());
  const [label, setLabel] = useState(() => formatCountdown(target.getTime() - Date.now()));

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const msRemaining = target.getTime() - Date.now();
      if (msRemaining <= 0) {
        setTarget(getNextSundayMidnightPacific());
        return;
      }
      setLabel(formatCountdown(msRemaining));
    }, 1_000);

    return () => window.clearInterval(intervalId);
  }, [target]);

  return label;
}
