import mongoose, { Types } from 'mongoose';
import dns from 'node:dns/promises';
import { DATABASE_URL } from '../config';
import { UserModel } from '../models/user';
import { OrderModel } from '../models/orderModel';
import { ProductModel } from '../models/productModel';
import { ShipmentModel } from '../models/shipment';
import { GiftModel } from '../models/gift';
import { generateRoute, generateTrackingNumber, pickCourier } from '../utils/routeGenerator';
import { generateOrderId } from '../services/orderService';
import type { Address } from '../types/address';

// npm run seed:delivered-order-claims -- someone@example.com
const targetEmailArg = process.argv[2];
if (!targetEmailArg) {
	console.error(
		'No target email provided. Run with: npm run seed:delivered-order-claims -- you@example.com',
	);
	process.exit(1);
}
const TARGET_USER_EMAIL = targetEmailArg;
const CLAIMABLE_COUNT = 5;
const EXPIRED_COUNT = 3;
// Claimable and tagged with a giftId, so the Order Claim page's "🎁 Gift"
// badge has something to render during dev testing.
const GIFT_CLAIMABLE_COUNT = 2;
const ORDER_COUNT = CLAIMABLE_COUNT + EXPIRED_COUNT + GIFT_CLAIMABLE_COUNT;
// How far before "today" the expired batch is delivered — comfortably past
// deliveredAt + CLAIM_WINDOW_MS so the claim window has already closed.
const EXPIRED_DELIVERY_LOOKBACK_DAYS = 5;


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
	// Mirrors server.ts's startup: on some Windows setups Node's own DNS
	// resolver (used for the mongodb+srv:// lookup) reads a stale OS network
	// snapshot and defaults to 127.0.0.1 instead of the system's real
	// resolvers, independent of what ipconfig/nslookup report.
	dns.setServers(['1.1.1.1', '8.8.8.8']);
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

		// re-running this script picks a different random set each time.
		const shuffledProducts = [...allProducts].sort(() => Math.random() - 0.5);
		const claimableProducts = shuffledProducts.slice(0, CLAIMABLE_COUNT);
		const expiredProducts = shuffledProducts.slice(CLAIMABLE_COUNT, CLAIMABLE_COUNT + EXPIRED_COUNT);
		const giftProducts = shuffledProducts.slice(
			CLAIMABLE_COUNT + EXPIRED_COUNT,
			CLAIMABLE_COUNT + EXPIRED_COUNT + GIFT_CLAIMABLE_COUNT,
		);

		const userId = user._id;
		const targetUserName = user.name;

		// Any other user stands in as the gift sender. Falls back to the
		// target user themself if they're the only account in the DB — a
		// self-gift is a little odd but harmless for a dev seed.
		const senderCandidate = await UserModel.findOne({ _id: { $ne: userId } }).exec();
		const giftSenderId = senderCandidate?._id ?? userId;
		const giftSenderName = senderCandidate?.name ?? targetUserName;

		const today = todayInPacific();
		const claimableDeliveredAt = pacificWallClockToInstant(today.year, today.month, today.day, 12, 30);
		const expiredDeliveredAt = new Date(
			claimableDeliveredAt.getTime() - EXPIRED_DELIVERY_LOOKBACK_DAYS * 24 * 60 * 60 * 1000,
		);

		async function seedOrder(
			product: (typeof allProducts)[number],
			deliveredAt: Date,
			label: string,
			giftId: InstanceType<typeof Types.ObjectId> | null = null,
		): Promise<void> {
			const quantity = 1;
			const claimRewardXp = computeClaimReward(product.price, quantity);
			const estimatedDeliveryAt = new Date(deliveredAt.getTime() - 10 * 60 * 1000);
			const shippedAt = new Date(deliveredAt.getTime() - 2 * 24 * 60 * 60 * 1000);
			const placedAt = new Date(shippedAt.getTime() - 6 * 60 * 60 * 1000);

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
					giftId,
				},
			]);

			const order = await OrderModel.create({
				orderId: generateOrderId(),
				userId,
				shipments: [shipment._id],
			});

			await UserModel.findByIdAndUpdate(userId, { $push: { orders: order._id } }).exec();

			console.log(`Created order ${order.orderId} — ${product.name} ($${product.price}, +${claimRewardXp} XP ${label})`);
		}

		// Creates a real Gift document (so it also shows up under "Gifts
		// received" in Purchase History) before wrapping it in the same
		// already-delivered/claimable Shipment as seedOrder above, tagged
		// with that gift's id.
		async function seedGiftOrder(product: (typeof allProducts)[number], deliveredAt: Date): Promise<void> {
			const gift = await GiftModel.create({
				senderId: giftSenderId,
				recipientId: userId,
				senderName: giftSenderName,
				recipientName: targetUserName,
				items: [
					{
						productId: product._id,
						name: product.name,
						price: product.price,
						listingImageURL: product.listingImageURL,
						quantity: 1,
					},
				],
				deliveryMode: 'now',
				status: 'sent',
				sentAt: deliveredAt,
			});

			await seedOrder(product, deliveredAt, 'claimable, gifted', gift._id);
		}

		for (const product of claimableProducts) {
			await seedOrder(product, claimableDeliveredAt, 'claimable');
		}
		for (const product of expiredProducts) {
			await seedOrder(product, expiredDeliveredAt, 'expired');
		}
		for (const product of giftProducts) {
			await seedGiftOrder(product, claimableDeliveredAt);
		}

		console.log(
			`Done. Created ${CLAIMABLE_COUNT} claimable orders, ${EXPIRED_COUNT} expired orders, and ` +
				`${GIFT_CLAIMABLE_COUNT} claimable gift-tagged orders (delivered ${claimableDeliveredAt.toISOString()}) ` +
				`for ${TARGET_USER_EMAIL}.`,
		);
	} finally {
		await mongoose.disconnect();
	}
}

seedDeliveredOrderClaims().catch((error: unknown) => {
	console.error('Failed to seed delivered order claims:', error);
	process.exit(1);
});
