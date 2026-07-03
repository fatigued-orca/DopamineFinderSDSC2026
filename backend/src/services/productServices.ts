import { Types } from 'mongoose';
import { ProductModel } from '../models/productModel';
import type { ProductInput } from '../types/productTypes';
import { HttpError } from '../utils/httpError';

export async function createProduct(input: ProductInput) {
    const createdProduct = await ProductModel.create({
        name: input.name.trim(),
        description: input.description.trim(),
        price: input.price,
        listingImageURL: input.listingImageURL?.trim(),
    });
    return createdProduct;
}

export async function getProductById(productId: string) {
    if (!Types.ObjectId.isValid(productId)) {
        throw new HttpError(400, 'Invalid product id.');
    }

    const product = await ProductModel.findById(productId).exec();

    if (!product) {
        throw new HttpError(404, 'Product not found.');
    }
    return product;
}

export async function listProducts() {
    return ProductModel.find().sort({ createdAt: -1 }).exec();
}