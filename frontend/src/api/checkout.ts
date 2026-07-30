import type { Address } from "../types/address";
import type { ShipmentView } from "../types/shipment";
import { request } from "./client";

export function placeCheckout(shippingAddress: Address): Promise<ShipmentView[]> {
  return request<ShipmentView[]>("/api/checkout", {
    method: "POST",
    body: JSON.stringify({ shippingAddress }),
  });
}
