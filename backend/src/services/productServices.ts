import { Types } from 'mongoose';
import { CartModel } from '../models/cart';
import { ProductModel } from '../models/productModel';
import type { ProductInput } from '../types/productTypes';
import { HttpError } from '../utils/httpError';

function escapeRegex(input: string) {
    return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function createProduct(input: ProductInput) {
    const createdProduct = await ProductModel.create({
        name: input.name.trim(),
        description: input.description.trim(),
        price: input.price,
        listingImageURL: input.listingImageURL?.trim(),
        department: input.department,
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

export async function listProductsByNameFilter(name: string) {
    const normalizedName = name.trim();
    const escapedName = escapeRegex(normalizedName);

    return ProductModel.find({
        name: { $regex: escapedName, $options: 'i' },
    }).sort({ createdAt: -1 }).exec();
}

export async function listProductsByPriceRangeFilter(minPrice: number, maxPrice: number) {
    return ProductModel.find({
        price: {
            $gte: minPrice,
            $lte: maxPrice,
        },
    }).sort({ createdAt: -1 }).exec();
}

export async function deleteProduct(productId: string) {
    if (!Types.ObjectId.isValid(productId)) {
        throw new HttpError(400, 'Invalid product id.');
    }

    const deletedProduct = await ProductModel.findByIdAndDelete(productId).exec();

    if (!deletedProduct) {
        throw new HttpError(404, 'Product not found.');
    }

    await CartModel.updateMany(
        { 'items.productId': deletedProduct._id },
        { $pull: { items: { productId: deletedProduct._id } } },
    ).exec();

    return deletedProduct;
}

export async function updateProduct(productId: string, input: ProductInput) {
    if (!Types.ObjectId.isValid(productId)) {
        throw new HttpError(400, 'Invalid product id.');
    }

    const updatedProduct = await ProductModel.findByIdAndUpdate(
        productId,
        {
            name: input.name.trim(),
            description: input.description.trim(),
            price: input.price,
            listingImageURL: input.listingImageURL?.trim(),
            department: input.department,
        },
        { returnDocument: "after", runValidators: true },
    ).exec();

    if (!updatedProduct) {
        throw new HttpError(404, 'Product not found.');
    }
    return updatedProduct;
}
