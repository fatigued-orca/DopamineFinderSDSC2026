import { Schema, model, type HydratedDocument, Types } from 'mongoose';

export interface CartItem {
	productId: Types.ObjectId;
	name: string;
	price: number;
	listingImageURL?: string;
	quantity: number;
	addedAt: Date;
	updatedAt: Date;
}

export interface Cart {
	userId: Types.ObjectId;
	items: CartItem[];
	createdAt: Date;
	updatedAt: Date;
}

export type CartDocument = HydratedDocument<Cart>;

const cartItemSchema = new Schema<CartItem>(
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
		addedAt: {
			type: Date,
			required: true,
		},
		updatedAt: {
			type: Date,
			required: true,
		},
	},
	{ _id: false },
);

const cartSchema = new Schema<Cart>(
	{
		userId: {
			type: Schema.Types.ObjectId,
			required: true,
		},
		items: {
			type: [cartItemSchema],
			default: [],
		},
	},
	{
		timestamps: true,
	},
);

cartSchema.index({ userId: 1 }, { unique: true });

export const CartModel = model<Cart>('Cart', cartSchema);
