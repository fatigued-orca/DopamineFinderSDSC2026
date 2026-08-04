import { Types } from 'mongoose';
import { OrderModel } from '../models/orderModel';
import { UserModel } from '../models/user';
import { ProductModel } from '../models/productModel';
import type { ShipmentDocument } from '../models/shipment';
import { createShipmentsForOrder, toShipmentView } from './shipmentService';
import type { Address } from '../types/address';
import type { OrderItemInput } from '../types/orderTypes';
import { HttpError } from '../utils/httpError';
import ScavengerChallengeModel from '../models/scavengerChallenge';
import scavengerHuntCompletionModel from '../models/scavengerHuntCompletion';

function pad(num: number, size = 2) {
    return num.toString().padStart(size, '0');
}

export function generateOrderId(): string {
    const now = new Date();
    const y = now.getFullYear();
    const m = pad(now.getMonth() + 1);
    const d = pad(now.getDate());
    const time = now.getTime().toString(36).toUpperCase();
    const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
    return `ORD-${y}${m}${d}-${time}-${rand}`;
}

async function shipmentDocsToViews(shipments: ShipmentDocument[]) {
    const now = new Date();
    const products = await ProductModel.find({ _id: { $in: shipments.map((shipment) => shipment.productId) } }).exec();
    const productsById = new Map(products.map((product) => [product.id, product]));

    return shipments.map((shipment) => toShipmentView(shipment, productsById.get(shipment.productId.toString()), now));
}

// Deliberately narrower than OrderDocument — this only reads fields that are
// identical whether `order` came from a plain find() or a populated one
// (where `.shipments` is ShipmentDocument[] instead of ObjectId[]).
interface OrderSummarySource {
    id: string;
    orderId: string;
    userId?: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

// userId is optional here defensively — pre-existing Order documents from
// before this schema required it (the old POST /api/orders let a client omit
// or fake it) may still have none stored, and Mongoose's `required: true`
// only enforces on new writes, not retroactively on old documents.
function toOrderSummary(order: OrderSummarySource) {
    return {
        id: order.id,
        orderId: order.orderId,
        userId: order.userId?.toString(),
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
    };
}

export async function createOrder(userId: string, shippingAddress: Address, items: OrderItemInput[]) {
    const shipments = await createShipmentsForOrder({ shippingAddress, items });

    const order = await OrderModel.create({
        orderId: generateOrderId(),
        userId: new Types.ObjectId(userId),
        shipments: shipments.map((shipment) => new Types.ObjectId(shipment.id)),
    });

    await UserModel.findByIdAndUpdate(userId, { $push: { orders: order._id } }).exec();

    // Check if the order contains the daily scavenger hunt target
    const currentChallenge = await checkForScavengerHuntTarget(order, items);
    let scavengerHuntProductName = null;
    let scavengerHuntProductImageURL = null;
    let userCompletedChallenge = false;

    // If the order contains the scavenger hunt target, fetch the product details and record the completion
    if (currentChallenge) {
        const product = await ProductModel.findById(currentChallenge.productId);

        // If the product exists, extract its name and image URL.
        if (product) {
            scavengerHuntProductName = product.name;
            scavengerHuntProductImageURL = product.listingImageURL;
        }
        
        // Record that the user completed this challenge
        console.log(`User ${userId} has completed scavenger hunt challenge ${currentChallenge._id}.`);
        userCompletedChallenge = await recordScavengerHuntCompletion(userId, currentChallenge._id.toString());
    }

    //return the order summary, shipments, and scavenger hunt details
    return {
        order: toOrderSummary(order),
        shipments,
        hasScavengerHuntTarget: !!currentChallenge,
        scavengerHuntProductName,
        scavengerHuntProductImageURL,
        userCompletedChallenge
    };
}


export async function addShipmentsToOrder(
    orderId: string,
    requestingUserId: string,
    shippingAddress: Address,
    items: OrderItemInput[],
) {
    const order = await OrderModel.findOne({ orderId }).exec();

    if (!order) {
        throw new HttpError(404, 'Order not found.');
    }

    if (!order.userId || order.userId.toString() !== requestingUserId) {
        throw new HttpError(403, 'You do not have access to this order.');
    }

    const shipments = await createShipmentsForOrder({ shippingAddress, items });

    order.shipments.push(...shipments.map((shipment) => new Types.ObjectId(shipment.id)));
    await order.save();

    return { order: toOrderSummary(order), shipments };
}

export async function getOrderByOrderId(orderId: string) {
    const order = await OrderModel.findOne({ orderId })
        .populate<{ shipments: ShipmentDocument[] }>('shipments')
        .exec();

    if (!order) {
        return null;
    }

    const shipments = await shipmentDocsToViews(order.shipments);
    return { order: toOrderSummary(order), shipments };
}

// Dev convenience — lists every order in the DB, for spot-checking without
// knowing an orderId up front (mirrors listAllShipments).
export async function getAllOrders() {
    const orders = await OrderModel.find({})
        .sort({ createdAt: -1 })
        .populate<{ shipments: ShipmentDocument[] }>('shipments')
        .exec();

    return Promise.all(
        orders.map(async (order) => ({
            order: toOrderSummary(order),
            shipments: await shipmentDocsToViews(order.shipments),
        })),
    );
}

// Check if the order contains the daily scavenger hunt target and print success message
async function checkForScavengerHuntTarget(order: any, items: OrderItemInput[]) {
    try {
        // Get the current scavenger hunt challenge
        const currentChallenge = await ScavengerChallengeModel.findOne({}).sort({ date: -1 });

        if (!currentChallenge) {
            return null;
        }

        // Check if any items in the order match the scavenger hunt target
        const hasScavengerHuntTarget = items.some(item =>
            item.productId.toString() === currentChallenge.productId.toString()
        );
        if(!hasScavengerHuntTarget) {
            return null;
        }
        return currentChallenge;
    } catch (error) {
        // Silently fail if there's an error checking for scavenger hunt target
        // This prevents disrupting the order process
        console.error('Error checking for scavenger hunt target:', error);
        return null;
    }
}

export async function recordScavengerHuntCompletion(userId: string, challengeId: string) {
    try {
        // Check if user has already completed this challenge
        const existingCompletion = await scavengerHuntCompletionModel.findOne({
            userId: new Types.ObjectId(userId),
            scavengerChallengeId: new Types.ObjectId(challengeId)
        });

        if (existingCompletion) {
            // User has already completed this challenge, don't duplicate
            console.log(`User ${userId} has already completed scavenger hunt challenge ${challengeId}.`);
            return false;
        }

        // Create new completion record
        await scavengerHuntCompletionModel.create({
            userId: new Types.ObjectId(userId),
            scavengerChallengeId: new Types.ObjectId(challengeId)
        });

        // TODO: Optionally, you can also update the user's experience points or other rewards here
        // await UserModel.findByIdAndUpdate(userId, { $inc: { experience: challenge.rewardXP } }).exec();

        return true;
    } catch (error) {
        console.error('Error recording scavenger hunt completion:', error);
        return false;
    }
}

export async function hasUserCompletedScavengerHuntChallenge(userId: string, challengeId: string) {
    try {
        const completion = await scavengerHuntCompletionModel.findOne({
            userId: new Types.ObjectId(userId),
            scavengerChallengeId: new Types.ObjectId(challengeId)
        });
        
        return !!completion;
    } catch (error) {
        console.error('Error checking user scavenger hunt completion:', error);
        return false;
    }
}