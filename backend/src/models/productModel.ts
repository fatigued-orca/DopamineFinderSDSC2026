import { Schema, model, type HydratedDocument } from 'mongoose';

export interface Product {
    name: string;
    description: string;
    price: number;
    listingImageURL?: string;
    createdAt: Date;
    updatedAt: Date;
}

export type ProductDocument = HydratedDocument<Product>;

const productSchema = new Schema<Product>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120,
        },
        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000,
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
    },
    {
        timestamps: true,
    },
);

export const ProductModel = model<Product>('Product', productSchema);
