import { useEffect, useState } from "react";
import { ApiError, getShipmentById } from "../api/shipments";
import type { ShipmentView } from "../types/shipment";

// The backend computes status/position live from the current time, so a
// single fetch goes stale — this polls to keep the screen honest.
const POLL_INTERVAL_MS = 25_000;

export function useShipment(shipmentId: string | undefined) {
  const [shipment, setShipment] = useState<ShipmentView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!shipmentId) {
      setIsLoading(false);
      setError("No shipment id in the URL.");
      return;
    }

    let cancelled = false;
    let intervalId: ReturnType<typeof setInterval> | undefined;

    async function load() {
      try {
        const data = await getShipmentById(shipmentId!);
        if (cancelled) return;

        setShipment(data);
        setError(null);

        // Delivered is a terminal state — nothing left to poll for.
        if (data.status === "delivered" && intervalId) {
          clearInterval(intervalId);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Failed to load shipment.");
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

    // Cleanup: runs when shipmentId changes or the component unmounts, so we
    // never leave a timer running against a page that's no longer visible.
    return () => {
      cancelled = true;
      if (intervalId) clearInterval(intervalId);
    };
  }, [shipmentId]);

  return { shipment, isLoading, error };
}
