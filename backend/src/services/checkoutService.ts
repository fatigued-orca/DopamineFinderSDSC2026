import { Types } from 'mongoose';
import { ProductModel } from '../models/productModel';

export interface CheckoutProduct {
    id: string;
    name: string;
    description: string;
    price: number;
    listingImageURL?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export function toCheckoutProduct(product: {
    _id?: Types.ObjectId | string;
    name: string;
    description: string;
    price: number;
    listingImageURL?: string;
    createdAt?: Date;
    updatedAt?: Date;
}): CheckoutProduct {
    return {
        id: product._id ? product._id.toString() : '',
        name: product.name,
        description: product.description,
        price: product.price,
        listingImageURL: product.listingImageURL,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt,
    };
}

export async function listProductsForCheckout(): Promise<CheckoutProduct[]> {
    const products = await ProductModel.find().sort({ createdAt: -1 }).exec();
    return products.map(toCheckoutProduct);
}
