import type { CreateShipmentsInput, ShipmentView } from "../types/shipment";
import { request } from "./client";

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
