import type { CreateShipmentsInput, ShipmentView } from "../types/shipment";

const BASE_URL = import.meta.env.VITE_API_URL;

if (!BASE_URL) {
  throw new Error("VITE_API_URL is not set. Add it to your .env file (e.g. VITE_API_URL=http://localhost:3000).");
}

// Thrown whenever the backend responds with a non-2xx status. Carries the
// HTTP status code plus whatever message the backend put in { error }
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });

  if (!response.ok) {
    let message = response.statusText;
    try {
      const body = await response.json();
      message = body.error ?? message;
    } catch {
      // response body wasn't JSON — fall back to the status text
    }
    throw new ApiError(response.status, message);
  }

  return response.json() as Promise<T>;
}

export function getShipmentById(shipmentId: string): Promise<ShipmentView> {
  return request<ShipmentView>(`/api/shipments/${shipmentId}`);
}

export function listShipmentsForOrder(orderId: string): Promise<ShipmentView[]> {
  return request<ShipmentView[]>(`/api/shipments/order/${orderId}`);
}

export function listShipmentsForUser(userId: string): Promise<ShipmentView[]> {
  return request<ShipmentView[]>(`/api/shipments/user/${userId}`);
}

export function createShipments(input: CreateShipmentsInput): Promise<ShipmentView[]> {
  return request<ShipmentView[]>("/api/shipments", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
