import { Types } from 'mongoose';
import { GiftModel, type GiftDocument, type GiftItem } from '../models/gift';
import { OrderModel } from '../models/orderModel';
import { ProductModel } from '../models/productModel';
import { ShipmentModel } from '../models/shipment';
import { UserModel } from '../models/user';
import { listFriends } from './friendService';
import { createShipmentsForOrder } from './shipmentService';
import { generateOrderId } from './orderService';
import { computeShipmentProgress } from '../utils/shipmentStatus';
import type { CreateGiftInput, GiftActionResponse, GiftResponse } from '../types/gift';
import type { Address } from '../types/address';
import type { ShipmentItemInput, ShipmentStatus } from '../types/shipment';
import { HttpError } from '../utils/httpError';

function round2(value: number): number {
	return Math.round((value + Number.EPSILON) * 100) / 100;
}

// Gifting has no shipping-address step of its own (the sender never enters
// one), so the recipient's gift order ships to a placeholder address —
// consistent with how the rest of this app's delivery data (route, courier,
// timing) is already simulated rather than real.
const GIFT_FALLBACK_ADDRESS: Address = {
	line1: '1 Surprise Lane',
	city: 'Giftville',
	state: 'CA',
	zip: '90210',
};

// Wraps the gift's items in a real Order + Shipment(s) for the recipient,
// tagged with giftId, so the gift shows up on the recipient's Order Claim
// page (and Purchase History) like any other delivered order, with a "Gift"
// tag. Mirrors orderService.createOrder's shipments-then-Order-then-user
// sequence, but deliberately kept separate from checkout: gifting has no
// shipping address or scavenger-hunt eligibility to fold in.
async function materializeGiftOrder(gift: GiftDocument): Promise<void> {
	const items: ShipmentItemInput[] = gift.items.map((item) => ({
		productId: item.productId.toString(),
		quantity: item.quantity,
	}));

	const shipments = await createShipmentsForOrder({
		shippingAddress: GIFT_FALLBACK_ADDRESS,
		items,
		giftId: gift.id,
	});

	const order = await OrderModel.create({
		orderId: generateOrderId(),
		userId: gift.recipientId,
		shipments: shipments.map((shipment) => new Types.ObjectId(shipment.id)),
	});

	await UserModel.findByIdAndUpdate(gift.recipientId, { $push: { orders: order._id } }).exec();
}

function toGiftResponse(gift: GiftDocument, deliveryStatus?: ShipmentStatus): GiftResponse {
	const items = gift.items.map((item) => ({
		productId: item.productId.toString(),
		name: item.name,
		price: item.price,
		listingImageURL: item.listingImageURL,
		quantity: item.quantity,
		lineTotal: round2(item.price * item.quantity),
	}));

	return {
		id: gift.id,
		senderId: gift.senderId.toString(),
		recipientId: gift.recipientId.toString(),
		senderName: gift.senderName,
		recipientName: gift.recipientName,
		items,
		subtotal: round2(items.reduce((total, item) => total + item.lineTotal, 0)),
		message: gift.message,
		deliveryMode: gift.deliveryMode,
		scheduledFor: gift.scheduledFor,
		timeZone: gift.timeZone,
		status: gift.status,
		sentAt: gift.sentAt,
		deliveryStatus,
		createdAt: gift.createdAt,
		updatedAt: gift.updatedAt,
	};
}

// Batch-loads each sent gift's shipment (matched by giftId) and computes its
// live tracking status — a gift being 'sent' only means the sender handed
// it off, not that the package has arrived, so this is what lets the UI
// show the recipient the real delivery state instead of implying it's
// already there. Gifts without a shipment yet (still 'scheduled') are
// simply absent from the returned map.
async function getDeliveryStatuses(gifts: GiftDocument[]): Promise<Map<string, ShipmentStatus>> {
	const sentGiftIds = gifts.filter((gift) => gift.status === 'sent').map((gift) => gift._id);
	if (sentGiftIds.length === 0) {
		return new Map();
	}

	const shipments = await ShipmentModel.find({ giftId: { $in: sentGiftIds } }).exec();
	const now = new Date();

	return new Map(
		shipments
			.filter((shipment) => shipment.giftId)
			.map((shipment) => [shipment.giftId!.toString(), computeShipmentProgress(shipment.route, now).status]),
	);
}

// Resolves whichever recipient shape the client sent down to a concrete user,
// then confirms sender and recipient are actually friends — gifting reuses
// the friendship graph rather than introducing its own allow-list. The
// friend's display name comes along for free from that same lookup, so it
// can be snapshotted onto the gift without a second query.
async function resolveRecipient(
	senderId: string,
	recipient: CreateGiftInput['recipient'],
): Promise<{ id: Types.ObjectId; name?: string }> {
	let recipientId: string;

	if (recipient.mode === 'code') {
		const normalizedCode = recipient.friendCode?.trim() ?? '';
		const target = await UserModel.findOne({ friendCode: normalizedCode }).exec();
		if (!target) {
			throw new HttpError(404, 'Invalid friend code.');
		}
		recipientId = target.id;
	} else {
		if (!recipient.friendId) {
			throw new HttpError(400, 'recipient.friendId is required.');
		}
		recipientId = recipient.friendId;
	}

	if (recipientId === senderId) {
		throw new HttpError(400, "You can't send a gift to yourself.");
	}

	const friends = await listFriends(senderId);
	const matchedFriend = friends.find((friend) => friend.id === recipientId);
	if (!matchedFriend) {
		throw new HttpError(400, 'You can only send gifts to friends.');
	}

	return { id: new Types.ObjectId(recipientId), name: matchedFriend.name ?? undefined };
}

// Snapshots name/price/image at send time, same reasoning as the cart: if the
// product changes later, a gift already sent shouldn't silently reflow.
async function buildGiftItems(inputItems: CreateGiftInput['items']): Promise<GiftItem[]> {
	// Gifting is one product at a time (quantity is adjustable, but it's
	// always a single line item) — enforced here, not just in the UI, since
	// this is the actual request boundary.
	if (inputItems.length !== 1) {
		throw new HttpError(400, 'A gift can only include one item at a time.');
	}

	for (const item of inputItems) {
		if (!Types.ObjectId.isValid(item.productId)) {
			throw new HttpError(400, 'Invalid product id.');
		}
	}

	const products = await ProductModel.find({
		_id: { $in: inputItems.map((item) => item.productId) },
	}).exec();
	const productsById = new Map(products.map((product) => [product.id, product]));

	return inputItems.map((item) => {
		const product = productsById.get(item.productId);
		if (!product) {
			throw new HttpError(404, `Product ${item.productId} not found.`);
		}

		return {
			productId: new Types.ObjectId(item.productId),
			name: product.name,
			price: product.price,
			listingImageURL: product.listingImageURL,
			quantity: item.quantity ?? 1,
		};
	});
}

// There's no delivery worker/cron in this codebase, so a scheduled gift's
// status is only ever brought up to date lazily, on read: anything whose
// scheduledFor has passed flips to 'sent' here, using the promised time
// (not "now") as sentAt so the displayed date matches what was scheduled.
//
// This runs on every gift read (listSentGifts, listReceivedGifts,
// findGiftForUser), and a single page load can easily fire more than one of
// those concurrently — e.g. PurchaseHistoryPage calls listReceivedGifts and
// listSentGifts in parallel. Two concurrent calls both doing a find() then
// materializing would double-materialize the same due gift (two Orders/
// Shipments for one Gift). The findOneAndUpdate below is the fix: it atomically
// flips scheduled -> sent, so only the caller that actually performs that
// flip goes on to materialize; a second concurrent caller sees the gift is
// already 'sent' and gets null back, and skips it.
async function deliverDueGifts(): Promise<void> {
	const dueGifts = await GiftModel.find({
		status: 'scheduled',
		scheduledFor: { $lte: new Date() },
	}).exec();

	for (const gift of dueGifts) {
		const claimed = await GiftModel.findOneAndUpdate(
			{ _id: gift._id, status: 'scheduled' },
			{ status: 'sent', sentAt: gift.scheduledFor },
			{ returnDocument: 'after' },
		).exec();

		if (!claimed) {
			// Another concurrent call already claimed (and is materializing)
			// this gift.
			continue;
		}

		try {
			await materializeGiftOrder(claimed);
		} catch (error) {
			// Materialization failed after the status flip already
			// committed — roll it back to 'scheduled' so it's retried on the
			// next read instead of staying 'sent' with nothing behind it.
			await GiftModel.updateOne(
				{ _id: claimed._id, status: 'sent' },
				{ status: 'scheduled', sentAt: null },
			).exec();
			throw error;
		}
	}
}

export async function createGift(senderId: string, input: CreateGiftInput): Promise<GiftActionResponse> {
	const recipient = await resolveRecipient(senderId, input.recipient);
	const items = await buildGiftItems(input.items);
	const sender = await UserModel.findById(senderId).exec();
	const isScheduled = input.delivery.mode === 'schedule';
	const now = new Date();

	const gift = await GiftModel.create({
		senderId: new Types.ObjectId(senderId),
		recipientId: recipient.id,
		senderName: sender?.name,
		recipientName: recipient.name,
		items,
		message: input.message?.trim() || undefined,
		deliveryMode: input.delivery.mode,
		scheduledFor: isScheduled && input.delivery.scheduledFor ? new Date(input.delivery.scheduledFor) : undefined,
		timeZone: input.delivery.timeZone,
		// "Send now" has no delivery worker to wait on, so it's sent the
		// instant it's created. "Schedule" stays pending until a future
		// delivery job (not built yet) flips it to sent.
		status: isScheduled ? 'scheduled' : 'sent',
		sentAt: isScheduled ? undefined : now,
	});

	// "Schedule" stays pending — its recipient order is materialized later,
	// lazily, by deliverDueGifts once scheduledFor passes.
	if (!isScheduled) {
		await materializeGiftOrder(gift);
	}

	return {
		message: isScheduled ? 'Gift scheduled.' : 'Gift sent.',
		gift: toGiftResponse(gift),
	};
}

export async function listSentGifts(senderId: string): Promise<GiftResponse[]> {
	await deliverDueGifts();
	const gifts = await GiftModel.find({ senderId: new Types.ObjectId(senderId) })
		.sort({ createdAt: -1 })
		.exec();
	const deliveryStatuses = await getDeliveryStatuses(gifts);
	return gifts.map((gift) => toGiftResponse(gift, deliveryStatuses.get(gift.id)));
}

export async function listReceivedGifts(recipientId: string): Promise<GiftResponse[]> {
	await deliverDueGifts();
	const gifts = await GiftModel.find({ recipientId: new Types.ObjectId(recipientId), status: 'sent' })
		.sort({ createdAt: -1 })
		.exec();
	const deliveryStatuses = await getDeliveryStatuses(gifts);
	return gifts.map((gift) => toGiftResponse(gift, deliveryStatuses.get(gift.id)));
}

async function findGiftForUser(userId: string, giftId: string): Promise<GiftDocument> {
	if (!Types.ObjectId.isValid(giftId)) {
		throw new HttpError(400, 'Invalid gift id.');
	}

	await deliverDueGifts();
	const gift = await GiftModel.findById(giftId).exec();
	if (!gift || (gift.senderId.toString() !== userId && gift.recipientId.toString() !== userId)) {
		throw new HttpError(404, 'Gift not found.');
	}

	return gift;
}

export async function getGiftById(userId: string, giftId: string): Promise<GiftResponse> {
	const gift = await findGiftForUser(userId, giftId);
	return toGiftResponse(gift);
}

export async function cancelGift(userId: string, giftId: string): Promise<GiftActionResponse> {
	const gift = await findGiftForUser(userId, giftId);

	if (gift.senderId.toString() !== userId) {
		throw new HttpError(403, 'Only the sender can cancel a gift.');
	}

	if (gift.status !== 'scheduled') {
		throw new HttpError(400, `Gift already ${gift.status}.`);
	}

	gift.status = 'cancelled';
	await gift.save();

	return {
		message: 'Gift cancelled.',
		gift: toGiftResponse(gift),
	};
}
