import { Types } from 'mongoose';
import { OrderModel, type OrderDocument } from '../models/order';
import { ProfileModel } from '../models/profile';
import type { ProfileUpdateInput } from '../types/profileTypes';
import { HttpError } from '../utils/httpError';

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

////////////////TODO: implement with the merged shipment feature/////////////////////////
function findMostExpensiveItem(): null {
	// const allItems = orders.flatMap(order => order.items); //creates a list of all items purchased

	// if (allItems.length === 0) {
	// 	return null;
	// }

	// return allItems.reduce((mostExpensive, currentItem) =>
	// 	currentItem.priceAtPurchase > mostExpensive.priceAtPurchase ? currentItem : mostExpensive,
	// ); //compares the price and keeps the most expensive item on the list
	return null;
}

//flattens list of orders into a list of all items purchased
function buildPurchaseHistory(): [] {
	// return orders.flatMap(order =>
	// 	order.items.map(item => ({
	// 		orderId: order.id,
	// 		productId: item.productId,
	// 		productName: item.productName,
	// 		productImageURL: item.productImageURL,
	// 		priceAtPurchase: item.priceAtPurchase,
	// 		quantity: item.quantity,
	// 		status: order.status,
	// 		purchasedAt: order.createdAt,
	// 	})),
	// );
	return [];
}
////////////////////////////////////////////////////////////////////////////////////////

//finds all orders for one user, newest first, then formats them into purchase history
export async function getPurchaseHistoryForUser(userId: string) {
	// const validUserId = validateUserId(userId);
	// const orders = await OrderModel.find({ userId: validUserId }).sort({ createdAt: -1 }).exec();
	// return buildPurchaseHistory(orders);
	validateUserId(userId);
	return buildPurchaseHistory();
}

//main profile endpoint - uses all previous functions to finds orders, builds purchase history, 
//calculates total spent, and find more expensive items
export async function getProfilePageData(userId: string) {
	const validUserId = validateUserId(userId);

	const profile = await ProfileModel.findOne({ userId: validUserId }).exec();

	if (!profile) {
		throw new HttpError(404, 'Profile not found.');
	}

	const orders = await OrderModel.find({ userId: validUserId }).sort({ createdAt: -1 }).exec();
	// const purchaseHistory = buildPurchaseHistory(orders);
	const purchaseHistory = buildPurchaseHistory();
	// const mostExpensiveItem = findMostExpensiveItem(orders);
	const mostExpensiveItem = findMostExpensiveItem();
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