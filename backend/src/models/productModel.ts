import { Schema, model, type HydratedDocument } from 'mongoose';
import { DEPARTMENT_TYPES, type DepartmentTypes } from '../types/productTypes';

export interface Product {
    name: string;
    description: string;
    price: number;
    shuffleScore: number;
    listingImageURL?: string;
    department: DepartmentTypes;
    hint?: string;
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
        department: {
			type: String,
			required: true,
			enum: DEPARTMENT_TYPES,
		},
        hint: {
            type: String,
            trim: true,
            maxlength: 500,
        },
        shuffleScore: {
            type: Number,
            required: true,
            default: () => Math.random(),
        },
    },
    {
        timestamps: true,
    },
);

productSchema.index({ department: 1 });
productSchema.index({ price: 1 });
productSchema.index({ name: 1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ shuffleScore: 1 });

export const ProductModel = model<Product>('Product', productSchema);