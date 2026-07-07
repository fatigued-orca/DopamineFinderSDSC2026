import { Schema, model, type HydratedDocument, Types } from 'mongoose';

export interface OrderItem {
	productId: Types.ObjectId;
	productName: string;
	productImageURL?: string;
	priceAtPurchase: number;
	quantity: number;
}

export interface Order {
	userId: Types.ObjectId;
	items: OrderItem[];
	status: string;
	totalAmount: number;
	// placedAt: Date;

	createdAt: Date;
	updatedAt: Date;
}

export type OrderDocument = HydratedDocument<Order>;

const orderItemSchema = new Schema<OrderItem>(
	{
		productId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'Product',
		},
		productName: {
			type: String,
			required: true,
			trim: true,
            maxlength: 120
		},
		productImageURL: {
			type: String,
			trim: true,
			match: /^https?:\/\/.+/,
		},
		priceAtPurchase: {
			type: Number,
			required: true,
			min: 0,
		},
		quantity: {
			type: Number,
			required: true,
			min: 1,
		},
	},
	{ _id: false },
);


const orderSchema = new Schema<Order>(
	{
		userId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'User',
		},
		items: {
			type: [orderItemSchema],
			required: true,
			validate: { //custom rule - ensures at least one item was purchased
				validator: (items: OrderItem[]) => items.length > 0,
				message: 'Order must contain at least one item.',
			},
		},
		status: {
			type: String,
			required: true,
			trim: true,
			enum: [ //establishes set status values for now
                'placed',
                'processing', 
                'shipped',
                'out_for_delivery', 
                'delivered', 
                'cancelled',
                'lost'
            ],
			default: 'placed',
		},
		totalAmount: {
			type: Number,
			required: true,
			min: 0,
		},
		// placedAt: {
			// type: Date,
			// required: true,
			// default: Date.now,
		// },
	},
	{
		timestamps: true,
	},
);

export const OrderModel = model<Order>('Order', orderSchema);