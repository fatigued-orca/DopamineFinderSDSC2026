import mongoose from 'mongoose';
import { DATABASE_URL } from '../config';
import { UserModel } from '../models/user';
import { OrderModel } from '../models/orderModel';
import { ProductModel } from '../models/productModel';
import { ShipmentModel } from '../models/shipment';
import { generateRoute, generateTrackingNumber, pickCourier } from '../utils/routeGenerator';
import { generateOrderId } from '../services/orderService';
import type { Address } from '../types/address';

// npm run seed:delivered-order-claims -- someone@example.com
// Falls back to avalon@gmail.com if no email is passed.
const TARGET_USER_EMAIL = process.argv[2] ?? 'avalon@gmail.com';
const ORDER_COUNT = 5;


const CLAIM_WINDOW_MS = 1000 * 60 * 60 * 24 * 2; // 2 days to claim after delivery
const CLAIM_XP_PER_DOLLAR = 1;
const CLAIM_MIN_XP = 10;
const CLAIM_MAX_XP = 60;

function clamp(value: number, min: number, max: number): number {
	return Math.min(Math.max(value, min), max);
}

function computeClaimReward(priceAtPurchase: number, quantity: number): number {
	const orderValue = priceAtPurchase * quantity;
	return clamp(Math.round(orderValue * CLAIM_XP_PER_DOLLAR), CLAIM_MIN_XP, CLAIM_MAX_XP);
}

function pacificWallClockToInstant(year: number, month: number, day: number, hour: number, minute: number): Date {
	const timeZone = 'America/Los_Angeles';
	const naiveUtcGuess = Date.UTC(year, month - 1, day, hour, minute, 0);
	let candidate = new Date(naiveUtcGuess);

	for (let i = 0; i < 2; i += 1) {
		const parts = new Intl.DateTimeFormat('en-US', {
			timeZone,
			hour12: false,
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit',
		}).formatToParts(candidate);

		const value: Record<string, string> = {};
		for (const part of parts) value[part.type] = part.value;

		const wallClockAsUtc = Date.UTC(
			Number(value.year),
			Number(value.month) - 1,
			Number(value.day),
			Number(value.hour) === 24 ? 0 : Number(value.hour),
			Number(value.minute),
			Number(value.second),
		);
		const offset = wallClockAsUtc - candidate.getTime();
		candidate = new Date(naiveUtcGuess - offset);
	}

	return candidate;
}

// Today's calendar date as seen in Pacific time (not the machine's local
// timezone), so re-running this script always targets "today at 12:30pm
// PST/PDT" regardless of where/when it's run from.
function todayInPacific(): { year: number; month: number; day: number } {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone: 'America/Los_Angeles',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
	}).formatToParts(new Date());

	const value: Record<string, string> = {};
	for (const part of parts) value[part.type] = part.value;

	return { year: Number(value.year), month: Number(value.month), day: Number(value.day) };
}

const FALLBACK_ADDRESS: Address = {
	line1: '123 Market Street',
	city: 'San Francisco',
	state: 'CA',
	zip: '94105',
};

async function seedDeliveredOrderClaims(): Promise<void> {
	await mongoose.connect(DATABASE_URL);

	try {
		const user = await UserModel.findOne({ email: TARGET_USER_EMAIL.toLowerCase() }).exec();
		if (!user) {
			throw new Error(`No user found with email ${TARGET_USER_EMAIL}`);
		}

		const allProducts = await ProductModel.find({}).exec();
		if (allProducts.length < ORDER_COUNT) {
			throw new Error(`Only found ${allProducts.length} products in the catalog, need ${ORDER_COUNT}.`);
		}

		// re-running this script picks a different random 5 each time.
		const products = [...allProducts].sort(() => Math.random() - 0.5).slice(0, ORDER_COUNT);

		const today = todayInPacific();
		const deliveredAt = pacificWallClockToInstant(today.year, today.month, today.day, 12, 30);
		const estimatedDeliveryAt = new Date(deliveredAt.getTime() - 10 * 60 * 1000);
		const shippedAt = new Date(deliveredAt.getTime() - 2 * 24 * 60 * 60 * 1000);
		const placedAt = new Date(shippedAt.getTime() - 6 * 60 * 60 * 1000);

		for (const product of products) {
			const quantity = 1;
			const claimRewardXp = computeClaimReward(product.price, quantity);

			const [shipment] = await ShipmentModel.create([
				{
					trackingNumber: generateTrackingNumber(),
					productId: product._id,
					quantity,
					priceAtPurchase: product.price,
					destinationAddress: FALLBACK_ADDRESS,
					courier: pickCourier(),
					route: generateRoute(shippedAt, estimatedDeliveryAt),
					placedAt,
					shippedAt,
					estimatedDeliveryAt,
					deliveredAt,
					claimWindowExpiresAt: new Date(deliveredAt.getTime() + CLAIM_WINDOW_MS),
					claimedAt: null,
					claimRewardXp,
				},
			]);

			const order = await OrderModel.create({
				orderId: generateOrderId(),
				userId: user._id,
				shipments: [shipment._id],
			});

			await UserModel.findByIdAndUpdate(user._id, { $push: { orders: order._id } }).exec();

			console.log(`Created order ${order.orderId} — ${product.name} ($${product.price}, +${claimRewardXp} XP claimable)`);
		}

		console.log(`Done. Created ${ORDER_COUNT} delivered orders for ${TARGET_USER_EMAIL}, all delivered ${deliveredAt.toISOString()}.`);
	} finally {
		await mongoose.disconnect();
	}
}

seedDeliveredOrderClaims().catch((error: unknown) => {
	console.error('Failed to seed delivered order claims:', error);
	process.exit(1);
});
