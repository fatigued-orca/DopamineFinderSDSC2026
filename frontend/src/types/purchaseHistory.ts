export type PurchaseHistoryItem = {
    shipmentId: string;
    trackingNumber: string;
    productId: string;
    productName: string;
    productImageURL?: string;
    quantity: number;
    priceAtPurchase: number;
    status: string;
};

export type PurchaseHistoryOrder = {
    orderId: string;
    purchasedAt: string;
    itemCount: number;
    totalAmount: number;
    items: PurchaseHistoryItem[];
};

export type PurchaseHistoryResponse = {
    orders: PurchaseHistoryOrder[];
};

export type OrderSummaryResponse = {
    order: PurchaseHistoryOrder;
};