import { Schema, model, type HydratedDocument, Types } from 'mongoose';

export type GiftDeliveryMode = 'now' | 'schedule';
export type GiftStatus = 'scheduled' | 'sent' | 'cancelled';

export interface GiftItem {
	productId: Types.ObjectId;
	name: string;
	price: number;
	listingImageURL?: string;
	quantity: number;
}

export interface Gift {
	senderId: Types.ObjectId;
	recipientId: Types.ObjectId;
	// Snapshotted at creation, same reasoning as GiftItem's name/price: a
	// display name shouldn't change retroactively if the user renames later.
	senderName?: string;
	recipientName?: string;
	items: GiftItem[];
	message?: string;
	deliveryMode: GiftDeliveryMode;
	// Only set when deliveryMode === 'schedule'.
	scheduledFor?: Date;
	// IANA zone name (e.g. "America/Los_Angeles") captured from the sender's
	// device at scheduling time, so a scheduled date/time can be displayed
	// back the same way it was chosen.
	timeZone?: string;
	status: GiftStatus;
	sentAt?: Date;
	createdAt: Date;
	updatedAt: Date;
}

export type GiftDocument = HydratedDocument<Gift>;

const giftItemSchema = new Schema<GiftItem>(
	{
		productId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'Product',
		},
		name: {
			type: String,
			required: true,
			trim: true,
			maxlength: 120,
		},
		price: {
			type: Number,
			required: true,
			min: 0,
		},
		listingImageURL: {
			type: String,
			trim: true,
			match: /^https?:\/\/.+/,
		},
		quantity: {
			type: Number,
			required: true,
			min: 1,
		},
	},
	{ _id: false },
);

const giftSchema = new Schema<Gift>(
	{
		senderId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'User',
		},
		recipientId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'User',
		},
		senderName: {
			type: String,
			trim: true,
			maxlength: 120,
		},
		recipientName: {
			type: String,
			trim: true,
			maxlength: 120,
		},
		items: {
			type: [giftItemSchema],
			required: true,
			validate: {
				validator: (items: GiftItem[]) => items.length > 0,
				message: 'A gift needs at least one item.',
			},
		},
		message: {
			type: String,
			trim: true,
			maxlength: 300,
		},
		deliveryMode: {
			type: String,
			required: true,
			enum: ['now', 'schedule'],
		},
		scheduledFor: {
			type: Date,
		},
		timeZone: {
			type: String,
			trim: true,
			maxlength: 100,
		},
		status: {
			type: String,
			required: true,
			enum: ['scheduled', 'sent', 'cancelled'],
			default: 'scheduled',
		},
		sentAt: {
			type: Date,
		},
	},
	{ timestamps: true },
);

giftSchema.index({ senderId: 1, createdAt: -1 });
giftSchema.index({ recipientId: 1, createdAt: -1 });
// Backs the future delivery worker's "what's due" scan.
giftSchema.index({ status: 1, scheduledFor: 1 });

export const GiftModel = model<Gift>('Gift', giftSchema);
