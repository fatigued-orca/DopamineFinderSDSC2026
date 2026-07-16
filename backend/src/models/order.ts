import { Schema, model, type HydratedDocument, Types } from 'mongoose';


export interface Order {
	userId: Types.ObjectId;
	shipments: Types.ObjectId[];
	totalAmount: number;

	createdAt: Date;
	updatedAt: Date;
}

export type OrderDocument = HydratedDocument<Order>;

const orderSchema = new Schema<Order>(
	{
		userId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'User',
		},
		shipments: {
			type: [{
				type: Schema.Types.ObjectId,
				ref: 'Shipment'
			}],
			default: []
		},
		totalAmount: {
			type: Number,
			required: true,
			min: 0
		}
	},
	{ timestamps: true }
);

export const OrderModel = model<Order>('Order', orderSchema);