import { Schema, model, type HydratedDocument, Types } from 'mongoose';

// An Order is intentionally minimal — just who placed it and which Shipments
// (each already its own tracked, trackable document) came out of it. One-way
// reference only: Order points at Shipment, Shipment has no back-reference.
export interface OrderDoc {
    orderId: string;
    userId: Types.ObjectId;
    shipments: Types.ObjectId[];
    createdAt: Date;
    updatedAt: Date;
}

export type OrderDocument = HydratedDocument<OrderDoc>;

const orderSchema = new Schema<OrderDoc>(
    {
        orderId: { type: String, required: true, unique: true, index: true },
        userId: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
        shipments: {
            type: [{ type: Schema.Types.ObjectId, ref: 'Shipment' }],
            default: [],
        },
    },
    { timestamps: true },
);

export const OrderModel = model<OrderDoc>('Order', orderSchema);
