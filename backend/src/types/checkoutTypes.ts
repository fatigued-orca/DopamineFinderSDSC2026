export interface CheckoutItemRequest {
    productId: string;
    quantity: number;
}

export interface CheckoutItemSummary {
    productId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
}

export interface CheckoutSummary {
    items: CheckoutItemSummary[];
    subtotal: number;
    tax: number;
    total: number;
}
