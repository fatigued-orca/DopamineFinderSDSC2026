import { Schema, model, type HydratedDocument } from 'mongoose';

export interface ShipmentDoc {
    trackingNumber?: string | number;
    productId: string;
    address: {
        line1: string;
        city: string;
        state: string;
        zip: string;
    };
    courier?: string;
    status?: string;
}

export interface OrderDoc {
    orderId: string;
    userId?: string;
    shipments: ShipmentDoc[];
    subtotal: number;
    tax: number;
    total: number;
    status?: string;
    createdAt: Date;
    updatedAt: Date;
}

const shipmentSchema = new Schema<ShipmentDoc>(
    {
        trackingNumber: { type: Schema.Types.Mixed },
        productId: { type: String, required: true },
        address: {
            line1: { type: String, required: true },
            city: { type: String, required: true },
            state: { type: String, required: true },
            zip: { type: String, required: true },
        },
        courier: { type: String },
        status: { type: String },
    },
    { _id: false },
);

const orderSchema = new Schema<OrderDoc>(
    {
        orderId: { type: String, required: true, unique: true, index: true },
        userId: { type: String },
        shipments: { type: [shipmentSchema], default: [] },
        subtotal: { type: Number, required: true, min: 0 },
        tax: { type: Number, required: true, min: 0 },
        total: { type: Number, required: true, min: 0 },
        status: { type: String, default: 'created' },
    },
    { timestamps: true },
);

export type OrderDocument = HydratedDocument<OrderDoc>;

export const OrderModel = model<OrderDoc>('Order', orderSchema);
