import type { ShipmentStatus } from "./shipment";

export type GiftDeliveryMode = "now" | "schedule";
export type GiftStatus = "scheduled" | "sent" | "cancelled";
export type GiftRecipientMode = "friend" | "code";

export interface GiftItemView {
  productId: string;
  name: string;
  price: number;
  listingImageURL?: string;
  quantity: number;
  lineTotal: number;
}

export interface GiftView {
  id: string;
  senderId: string;
  recipientId: string;
  senderName?: string;
  recipientName?: string;
  items: GiftItemView[];
  subtotal: number;
  message?: string;
  deliveryMode: GiftDeliveryMode;
  scheduledFor?: string;
  timeZone?: string;
  status: GiftStatus;
  sentAt?: string;
  // Only present once status is "sent" — that's when the underlying
  // Shipment exists. "Sent" means the sender handed it off, not that the
  // package has arrived yet.
  deliveryStatus?: ShipmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface GiftActionView {
  message: string;
  gift: GiftView;
}

export interface CreateGiftItemInput {
  productId: string;
  quantity?: number;
}

export interface CreateGiftRecipientInput {
  mode: GiftRecipientMode;
  friendId?: string;
  friendCode?: string;
}

export interface CreateGiftDeliveryInput {
  mode: GiftDeliveryMode;
  scheduledFor?: string;
  timeZone?: string;
}

export interface CreateGiftInput {
  items: CreateGiftItemInput[];
  recipient: CreateGiftRecipientInput;
  message?: string;
  delivery: CreateGiftDeliveryInput;
}
