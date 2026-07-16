import { useEffect, useRef, useState } from "react";
import { ApiError, getShipmentByTrackingNumber } from "../api/shipments";
import type { ShipmentView } from "../types/shipment";

// The backend computes status/position live from the current time, so a
// single fetch goes stale — this polls to keep the screen updated.
const POLL_INTERVAL_MS = 90_000;

export function useShipment(trackingNumber: string | undefined) {
  const [shipment, setShipment] = useState<ShipmentView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasDataRef = useRef(false);

  useEffect(() => {
    if (!trackingNumber) {
      setIsLoading(false);
      setShipment(null);
      setError("No tracking number in the URL.");
      return;
    }

    let cancelled = false;
    let intervalId: ReturnType<typeof setInterval> | undefined;
    hasDataRef.current = false;

    async function load() {
      try {
        const data = await getShipmentByTrackingNumber(trackingNumber!);
        if (cancelled) return;

        hasDataRef.current = true;
        setShipment(data);
        setError(null);

        if (data.status === "delivered" && intervalId) {
          clearInterval(intervalId);
        }
      } catch (err) {
        if (!cancelled) {
          // error when we have nothing to show.
          if (hasDataRef.current) {
            console.error("Shipment poll failed:", err);
          } else {
            setError(err instanceof ApiError ? err.message : "Failed to load shipment.");
          }
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    setIsLoading(true);
    setShipment(null);
    setError(null);
    load();
    intervalId = setInterval(load, POLL_INTERVAL_MS);

    // runs when trackingNumber changes or the component unmounts, so we
    // never leave a timer running against a page that's no longer visible.
    return () => {
      cancelled = true;
      if (intervalId) clearInterval(intervalId);
    };
  }, [trackingNumber]);

  return { shipment, isLoading, error };
}
