import { Types } from 'mongoose';
import { UserModel, type UserDocument } from '../models/user';
import { OrderModel, type OrderDocument } from '../models/order';
import { ShipmentModel, type ShipmentDocument } from '../models/shipment';
import { ProductModel, type ProductDocument } from '../models/productModel';
import type { ShipmentStatus } from '../types/shipment';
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


//Checks whether the authenticated user's ID is a valid MongoDB ObjectId
function validateUserId(userId: string): Types.ObjectId {
	if (!Types.ObjectId.isValid(userId)) {
		throw new HttpError(400, 'Invalid user id.');
	}

	return new Types.ObjectId(userId);
}

//adds up all order totals
function calculateTotalSpent(purchaseHistory: PurchaseHistoryItem[]): number {
	return purchaseHistory.reduce(
		(sum, item) => sum + item.priceAtPurchase * item.quantity, 0,);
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

async function getOrdersForUser( userId: Types.ObjectId ): Promise<{
	user: UserDocument;
	orders: OrderDocument[];
}> {
	const user = await UserModel.findById(userId).exec();

	if (!user) {
		throw new HttpError(404, 'User not found.');
	}

	if (user.orders.length === 0) {
		return { user, orders: [] };
	}

	const orders = await OrderModel.find({ _id: { $in: user.orders } }).sort({ createdAt: -1 }).exec();

	return { user, orders };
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
				productName: product?.name ?? 'Unknown product',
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
	const shipmentIds = orders.flatMap((order) => order.shipments);

	if (shipmentIds.length === 0) {
		return new Map();
	}

	const shipments = await ShipmentModel.find({ _id: { $in: shipmentIds } }).exec();

	return new Map(shipments.map((shipment) => [shipment.id, shipment]));
}

//similar to getShipmentsForOrders; loads products referenced by the shipments
async function getProductsForShipments(shipments: ShipmentDocument[]): Promise<Map<string, ProductDocument>> {
	const productIds = shipments.map((shipment) => shipment.productId);

	if (productIds.length === 0) {
		return new Map();
	}

	const products = await ProductModel.find({ _id: { $in: productIds } }).exec();

	return new Map(products.map((product) => [product.id, product]));
}

//finds all orders for one user, newest first, then formats them into purchase history
export async function getPurchaseHistoryForUser(userId: string) {
	const validUserId = validateUserId(userId);
	const { orders } = await getOrdersForUser(validUserId);

	return buildPurchaseHistory(orders);
}

//main profile endpoint - uses all previous functions to finds orders, builds purchase history, 
//calculates total spent, and find more expensive items
export async function getProfilePageData(userId: string) {
	const validUserId = validateUserId(userId);
	const { user, orders } = await getOrdersForUser(validUserId);
	const purchaseHistory = await buildPurchaseHistory(orders);
	const mostExpensiveItem = findMostExpensiveItem(purchaseHistory);
	const totalSpent = calculateTotalSpent(purchaseHistory);

	return {
		profile: {
			id: user.id,
			name: user.name ?? '',
			email: user.email,
			createdAt: user.createdAt,
		},
		stats: {
			totalSpent,
			mostExpensiveItem,
		},
		purchaseHistory,
	};
}

export async function getAllProfileUsers() {
	return UserModel.find()
		.select('_id name email createdAt updatedAt')
		.sort({ createdAt: -1 })
		.lean()
		.exec();
}