import { Types } from "mongoose";
import { UserModel } from "../models/user";
import { OrderModel, type OrderDocument } from "../models/order";
import { ShipmentModel, type ShipmentDocument } from "../models/shipment";
import { ProductModel, type ProductDocument } from "../models/productModel";
import type { ShipmentStatus } from "../types/shipment";
import { computeShipmentProgress } from "../utils/shipmentStatus";
import { HttpError } from "../utils/httpError";

export type PurchaseHistoryOrderItem = {
    shipmentId: string;
    trackingNumber: string;
    productId: string;
    productName: string;
    productImageURL?: string;
    quantity: number;
    priceAtPurchase: number;
    status: ShipmentStatus;
};

export type PurchaseHistoryOrder = {
    orderId: string;
    purchasedAt: Date;
    itemCount: number;
    totalAmount: number;
    items: PurchaseHistoryOrderItem[];
};

function validateObjectId(id: string, label: string): Types.ObjectId {
    if (!Types.ObjectId.isValid(id)) {
        throw new HttpError(400, `Invalid ${label}.`);
    }

    return new Types.ObjectId(id);
}

async function findUserOrders(userId: Types.ObjectId): Promise<OrderDocument[]> {
    const user = await UserModel.findById(userId).exec();

    if (!user) {
        throw new HttpError(404, "User not found.");
    }

    if (user.orders.length === 0) {
        return [];
    }

    return OrderModel.find({ _id: { $in: user.orders } }).sort({ createdAt: -1 }).exec();
}

async function getShipmentMap( orders: OrderDocument[] ): Promise<Map<string, ShipmentDocument>> {
    const shipmentIds = orders.flatMap((order) => order.shipments);

    if (shipmentIds.length === 0) {
        return new Map();
    }

    const shipments = await ShipmentModel.find({ _id: { $in: shipmentIds } }).exec();

    return new Map(shipments.map((shipment) => [shipment.id, shipment]));
}

async function getProductMap(shipments: ShipmentDocument[]): Promise<Map<string, ProductDocument>> {
    const productIds = shipments.map((shipment) => shipment.productId);

    if (productIds.length === 0) {
        return new Map();
    }

    const products = await ProductModel.find({ _id: { $in: productIds } }).exec();

    return new Map(products.map((product) => [product.id, product]));
}

function formatOrder(
    order: OrderDocument,
    shipmentMap: Map<string, ShipmentDocument>,
    productMap: Map<string, ProductDocument>,
): PurchaseHistoryOrder {
    const now = new Date();
    const items: PurchaseHistoryOrderItem[] = [];

    for (const shipmentId of order.shipments) {
        const shipment = shipmentMap.get(shipmentId.toString());

        if (!shipment) {
            continue;
        }

        const product = productMap.get(shipment.productId.toString());

        const progress = computeShipmentProgress(shipment.route, now);

        items.push({
            shipmentId: shipment.id,
            trackingNumber: shipment.trackingNumber,
            productId: shipment.productId.toString(),
            productName: product?.name ?? "Unknown product",
            productImageURL:
            product?.listingImageURL ?? undefined,
            quantity: shipment.quantity,
            priceAtPurchase: shipment.priceAtPurchase,
            status: progress.status,
        });
    }

    const totalAmount = items.reduce((sum, item) => sum + 
        item.priceAtPurchase * item.quantity, 0);

    return {
        orderId: order.id,
        purchasedAt: order.createdAt,
        itemCount: items.length,
        totalAmount,
        items
    };
}

async function formatOrders(orders: OrderDocument[]): Promise<PurchaseHistoryOrder[]> {
    const shipmentMap = await getShipmentMap(orders);
    const shipments = Array.from(shipmentMap.values());
    const productMap = await getProductMap(shipments);

    return orders.map((order) => formatOrder(order, shipmentMap, productMap));
}

export async function getOrdersForPurchaseHistory(userId: string): Promise<PurchaseHistoryOrder[]> {
    const validUserId = validateObjectId(userId, "user id");
    const orders = await findUserOrders(validUserId);

    return formatOrders(orders);
}

export async function getOrderSummaryForUser(userId: string, orderId: string): 
    Promise<PurchaseHistoryOrder> {
    
    const validUserId = validateObjectId(userId, "user id");
    const validOrderId = validateObjectId(orderId, "order id");
    const user = await UserModel.findById(validUserId).exec();

    if (!user) {
        throw new HttpError(404, "User not found.");
    }

    const ownsOrder = user.orders.some((storedOrderId) => storedOrderId.equals(validOrderId));

    if (!ownsOrder) {
        throw new HttpError(404, "Order not found for this user.");
    }

    const order = await OrderModel.findById(validOrderId).exec();

    if (!order) {
        throw new HttpError(404, "Order not found.");
    }

    const [formattedOrder] = await formatOrders([order]);

    return formattedOrder;
}