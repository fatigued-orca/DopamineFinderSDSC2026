import type { Address } from './address';

export interface OrderItemInput {
    productId: string;
    quantity: number;
}

// Shape of POST /api/orders and PATCH /api/orders/:orderId/shipments — both
// create real Shipments (via shipmentService.createShipmentsForOrder) from
// the same items + destination address.
export interface OrderShipmentsInput {
    shippingAddress: Address;
    items: OrderItemInput[];
}
