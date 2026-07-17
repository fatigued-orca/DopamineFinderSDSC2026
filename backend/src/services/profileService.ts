import { Types } from 'mongoose';
import { OrderModel, type OrderDocument } from '../models/order';
import { ShipmentModel, type ShipmentDocument } from '../models/shipment';
import { ProductModel, type ProductDocument } from '../models/productModel';
import { ProfileModel } from '../models/profile';
import type { ShipmentStatus } from '../types/shipment';
import type { ProfileUpdateInput } from '../types/profileTypes';
import { computeShipmentProgress } from '../utils/shipmentStatus';
import { HttpError } from '../utils/httpError';

type PurchaseHistoryItem = {
  orderId: string;
  shipmentId: string;
  trackingNumber: string;
  productId: string;
  productName: string;
  productImageURL?: string;
  priceAtPurchase: number;
  quantity: number;
  status: ShipmentStatus;
  purchasedAt: Date;
};

type MostExpensiveItem = {
  productId: string;
  productName: string;
  productImageURL?: string;
  priceAtPurchase: number;
  quantity: number;
};


//checks whether the userId from the URL is a real MongoDB ObjectId
function validateUserId(userId: string): Types.ObjectId {
	if (!Types.ObjectId.isValid(userId)) {
		throw new HttpError(400, 'Invalid user id.');
	}

	return new Types.ObjectId(userId);
}

//adds up all order totals
function calculateTotalSpent(orders: OrderDocument[]): number {
	return orders.reduce((sum, order) => sum + order.totalAmount, 0);
}

//finds item with highest purchase price (by single unit)
function findMostExpensiveItem(purchaseHistory: PurchaseHistoryItem[]): MostExpensiveItem | null {
	if (purchaseHistory.length === 0) {
		return null;
	}

	const mostExpensive = purchaseHistory.reduce(
		(currentMostExpensive, currentItem) => 
			currentItem.priceAtPurchase > currentMostExpensive.priceAtPurchase ? currentItem : currentMostExpensive
	);

	return {
		productId: mostExpensive.productId,
		productName: mostExpensive.productName,
		productImageURL: mostExpensive.productImageURL,
		priceAtPurchase: mostExpensive.priceAtPurchase,
		quantity: mostExpensive.quantity
	};
}

//Converts orders to individual purchase history items
//One shipment -> one purchase history row
async function buildPurchaseHistory(orders: OrderDocument[]): Promise<PurchaseHistoryItem[]> {
	const shipmentMap = await getShipmentsForOrders(orders);

	const shipments = Array.from(shipmentMap.values());
	const productMap = await getProductsForShipments(shipments);

	const now = new Date();
	const purchaseHistory: PurchaseHistoryItem[] = [];

	for (const order of orders) {
		for (const shipmentId of order.shipments) {
			const shipment = shipmentMap.get(shipmentId.toString());

			// An order will ref a real shipment, but skip
			// missing records instead of crashing the whole profile eek
			if (!shipment) {
				continue;
			}

			const product = productMap.get(shipment.productId.toString());
			const progress = computeShipmentProgress(shipment.route, now);

			purchaseHistory.push({
				orderId: order.id,
				shipmentId: shipment.id,
				trackingNumber: shipment.trackingNumber,
				productId: shipment.productId.toString(),
				productName: product?.name ?? "Unknown product",
				productImageURL: product?.listingImageURL ?? undefined,
				priceAtPurchase: shipment.priceAtPurchase,
				quantity: shipment.quantity,
				status: progress.status,
				purchasedAt: shipment.placedAt
			});
		}
	}

	return purchaseHistory;

}

//loads all the shipments from an order
async function getShipmentsForOrders(orders: OrderDocument[]): Promise<Map<string, ShipmentDocument>> {
	const shipmentIds = orders.flatMap((order) => order.shipments.map((shipmentId) => shipmentId));

	if (shipmentIds.length === 0) {
		return new Map();
	}

	const shipments = await ShipmentModel.find({_id: { $in: shipmentIds }}).exec();

	return new Map(
		shipments.map((shipment) => [
			shipment.id,
			shipment,
		]),
	);
}

//similar to getShipmentsForOrders; loads products referenced by the shipments
async function getProductsForShipments(shipments: ShipmentDocument[]): Promise<Map<string, ProductDocument>> {
	const productIds = shipments.map((shipment) => shipment.productId);

	if (productIds.length === 0) {
		return new Map();
	}

	const products = await ProductModel.find({_id: { $in: productIds }}).exec();

	return new Map(
	products.map((product) => [
		product.id,
		product,
	]),
	);
}

//finds all orders for one user, newest first, then formats them into purchase history
export async function getPurchaseHistoryForUser(userId: string) {
	const validUserId = validateUserId(userId);
	const orders = await OrderModel.find({ userId: validUserId }).sort({ createdAt: -1 }).exec();
	return buildPurchaseHistory(orders);
}

//main profile endpoint - uses all previous functions to finds orders, builds purchase history, 
//calculates total spent, and find more expensive items
export async function getProfilePageData(userId: string) {
	const validUserId = validateUserId(userId);

	const [profile, orders] = await Promise.all(
		[ProfileModel.findOne({ userId: validUserId }).exec(),
		OrderModel.find({ userId: validUserId }).sort({ createdAt: -1 }).exec()]
	);

	if (!profile) {
		throw new HttpError(404, 'Profile not found.');
	}

	// const orders = await OrderModel.find({ userId: validUserId }).sort({ createdAt: -1 }).exec();
	const purchaseHistory = await buildPurchaseHistory(orders);
	const mostExpensiveItem = findMostExpensiveItem(purchaseHistory);
	const totalSpent = calculateTotalSpent(orders);


	return {
		profile,
		stats: {
			totalSpent,
			mostExpensiveItem,
		},
		purchaseHistory
	};
}

//gets all profiles - mainly for dev purposes
export async function getAllProfiles() {
	return ProfileModel.find()
	.sort({ createdAt: -1 })
	.lean()
	.exec();
}

//updates editable profile fields
export async function updateProfileByUserId(userId: string, input: ProfileUpdateInput) {
	const validUserId = validateUserId(userId);

	const updatedProfile = await ProfileModel.findOneAndUpdate(
		{ userId: validUserId },
		{
			...(input.firstName !== undefined && { firstName: input.firstName.trim() }),
			...(input.lastName !== undefined && { lastName: input.lastName.trim() }),
			...(input.username !== undefined && { username: input.username.trim() }),
			...(input.email !== undefined && { email: input.email.trim().toLowerCase() }),
		},
		{ new: true, runValidators: true },
	).exec();

	if (!updatedProfile) {
		throw new HttpError(404, 'Profile not found.');
	}

	return updatedProfile;
}