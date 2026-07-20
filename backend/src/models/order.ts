import { Schema, model, type HydratedDocument, Types } from 'mongoose';


export interface Order {
	shipments: Types.ObjectId[];
	createdAt: Date;
	updatedAt: Date;
}

export type OrderDocument = HydratedDocument<Order>;

const orderSchema = new Schema<Order>(
	{
		shipments: {
			type: [{
				type: Schema.Types.ObjectId,
				ref: 'Shipment'
			}],
			default: []
		}
	},
	{ timestamps: true }
);

export const OrderModel = model<Order>('Order', orderSchema);