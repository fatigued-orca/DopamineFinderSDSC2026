import type { CreateShipmentsInput, ShipmentView } from "../types/shipment";
import { request } from "./client";

export { ApiError } from "./client";

export function getShipmentByTrackingNumber(trackingNumber: string): Promise<ShipmentView> {
  return request<ShipmentView>(`/api/shipments/${trackingNumber}`);
}

export function createShipments(input: CreateShipmentsInput): Promise<ShipmentView[]> {
  return request<ShipmentView[]>("/api/shipments", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
