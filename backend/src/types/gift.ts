import type { GiftDeliveryMode, GiftStatus } from '../models/gift';
import type { ShipmentStatus } from './shipment';

export type { GiftDeliveryMode, GiftStatus };

export type GiftRecipientMode = 'friend' | 'code';

export interface CreateGiftItemInput {
	productId: string;
	quantity?: number;
}

export interface CreateGiftRecipientInput {
	mode: GiftRecipientMode;
	// Required when mode === 'friend'.
	friendId?: string;
	// Required when mode === 'code'.
	friendCode?: string;
}

export interface CreateGiftDeliveryInput {
	mode: GiftDeliveryMode;
	// Required when mode === 'schedule'. ISO 8601 date-time string.
	scheduledFor?: string;
	// IANA zone name, e.g. "America/Los_Angeles".
	timeZone?: string;
}

export interface CreateGiftInput {
	items: CreateGiftItemInput[];
	recipient: CreateGiftRecipientInput;
	message?: string;
	delivery: CreateGiftDeliveryInput;
}

export interface GiftItemResponse {
	productId: string;
	name: string;
	price: number;
	listingImageURL?: string;
	quantity: number;
	lineTotal: number;
}

export interface GiftResponse {
	id: string;
	senderId: string;
	recipientId: string;
	senderName?: string;
	recipientName?: string;
	items: GiftItemResponse[];
	subtotal: number;
	message?: string;
	deliveryMode: GiftDeliveryMode;
	scheduledFor?: Date;
	timeZone?: string;
	status: GiftStatus;
	sentAt?: Date;
	// The underlying shipment's tracking status — only present once the gift
	// is 'sent' (that's when its Shipment exists). A gift being 'sent' means
	// the sender has handed it off, not that the package has arrived yet;
	// this lets the UI show the recipient the real delivery state instead of
	// implying it's already there.
	deliveryStatus?: ShipmentStatus;
	createdAt: Date;
	updatedAt: Date;
}

export interface GiftActionResponse {
	message: string;
	gift: GiftResponse;
}
