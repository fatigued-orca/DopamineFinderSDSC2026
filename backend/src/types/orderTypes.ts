export interface Address {
    line1: string;
    city: string;
    state: string;
    zip: string;
}

export interface Shipment {
    trackingNumber?: string | number;
    productId: string;
    address: Address;
    courier?: string;
    status?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface Order {
    orderId: string; // human-friendly order id
    userId?: string;
    shipments: Shipment[];
    subtotal: number;
    tax: number;
    total: number;
    status?: string;
    createdAt?: Date;
    updatedAt?: Date;
}
