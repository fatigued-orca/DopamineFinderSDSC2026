import { Types } from "mongoose";
import { UserModel } from "../models/user";
import { OrderModel, type OrderDocument } from "../models/orderModel";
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

function validateUserId(userId: string): Types.ObjectId {
    if (!Types.ObjectId.isValid(userId)) {
    throw new HttpError(400, "Invalid user id.");
    }

    return new Types.ObjectId(userId);
}

async function findUserOrders(userId: Types.ObjectId): Promise<OrderDocument[]> {
    const userExists = await UserModel.exists({_id: userId});

    if (!userExists) {
        throw new HttpError(404, "User not found.");
    }

    return OrderModel.find({ userId }).sort({ createdAt: -1 }).exec();
}

async function getShipmentMap( orders: OrderDocument[] ): Promise<Map<string, ShipmentDocument>> {
    const shipmentIds = orders.flatMap((order) => order.shipments);

    if (shipmentIds.length === 0) {
        return new Map();
    }

    // Excludes gift-received shipments (giftId set) — a gift recipient didn't
    // buy these, so they shouldn't appear in "Your Orders" or count toward
    // its totals. They're shown separately, in the Gifts received card.
    const shipments = await ShipmentModel.find({ _id: { $in: shipmentIds }, giftId: null }).exec();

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
            productImageURL: product?.listingImageURL ?? undefined,
            quantity: shipment.quantity,
            priceAtPurchase: shipment.priceAtPurchase,
            status: progress.status,
        });
    }

    const totalAmount = items.reduce((sum, item) => sum + item.priceAtPurchase * item.quantity, 0);

    return {
        orderId: order.orderId,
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

    // A gift-recipient's order is always entirely gift shipments (each gift
    // materializes its own dedicated Order), so once those are filtered out
    // above, it has nothing left — drop it rather than showing an empty row.
    return orders
        .map((order) => formatOrder(order, shipmentMap, productMap))
        .filter((order) => order.items.length > 0);
}

export async function getOrdersForPurchaseHistory(userId: string): Promise<PurchaseHistoryOrder[]> {
    const validUserId = validateUserId(userId);
    const orders = await findUserOrders(validUserId);

    return formatOrders(orders);
}

export async function getOrderSummaryForUser(userId: string, orderId: string): 
    Promise<PurchaseHistoryOrder> {
    
    const validUserId = validateUserId(userId);;
    // const validOrderId = validateObjectId(orderId, "order id");
    const userExists = await UserModel.exists({ _id: validUserId });

    if (!userExists) {
        throw new HttpError(404, "User not found.");
    }

    const order = await OrderModel.findOne({orderId, userId: validUserId}).exec();

    if (!order) {
        throw new HttpError(404, "Order not found for this user.");
    }

    const [formattedOrder] = await formatOrders([order]);

    // formatOrders drops orders left with no items after excluding gift
    // shipments — a gift recipient's order is always entirely gift
    // shipments, so this is what "not visible to this user" looks like here.
    if (!formattedOrder) {
        throw new HttpError(404, "Order not found for this user.");
    }

    return formattedOrder;
}