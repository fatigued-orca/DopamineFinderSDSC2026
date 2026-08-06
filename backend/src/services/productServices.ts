import { Types } from 'mongoose';
import { CartModel } from '../models/cart';
import { ProductModel } from '../models/productModel';
import type { DepartmentTypes, ProductInput } from '../types/productTypes';
import { HttpError } from '../utils/httpError';
import { buildPaginatedResult, type PaginationParams } from '../utils/pagination';

function escapeRegex(input: string) {
    return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export interface ProductListFilters {
    search?: string;
    department?: DepartmentTypes;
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

export async function listProducts(pagination: PaginationParams, filters: ProductListFilters = {}) {
    const filter: Record<string, unknown> = {};

    if (filters.search?.trim()) {
        filter.name = { $regex: escapeRegex(filters.search.trim()), $options: 'i' };
    }

    if (filters.department) {
        filter.department = filters.department;
    }

    const [data, totalCount] = await Promise.all([
        ProductModel.find(filter).sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit).exec(),
        ProductModel.countDocuments(filter).exec(),
    ]);

    return buildPaginatedResult(data, totalCount, pagination);
}

export async function listProductsByNameFilter(name: string, pagination: PaginationParams) {
    const normalizedName = name.trim();
    const escapedName = escapeRegex(normalizedName);
    const filter = { name: { $regex: escapedName, $options: 'i' } };

    const [data, totalCount] = await Promise.all([
        ProductModel.find(filter).sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit).exec(),
        ProductModel.countDocuments(filter).exec(),
    ]);

    return buildPaginatedResult(data, totalCount, pagination);
}

export async function listProductsByPriceRangeFilter(minPrice: number, maxPrice: number, pagination: PaginationParams) {
    const filter = {
        price: {
            $gte: minPrice,
            $lte: maxPrice,
        },
    };

    const [data, totalCount] = await Promise.all([
        ProductModel.find(filter).sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit).exec(),
        ProductModel.countDocuments(filter).exec(),
    ]);

    return buildPaginatedResult(data, totalCount, pagination);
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

export async function updateProduct(productId: string, input: ProductInput & { hint?: string }) {
    if (!Types.ObjectId.isValid(productId)) {
        throw new HttpError(400, 'Invalid product id.');
    }

    const updateFields: any = {
        name: input.name.trim(),
        description: input.description.trim(),
        price: input.price,
        listingImageURL: input.listingImageURL?.trim(),
        department: input.department,
    };

    if (input.hint !== undefined) {
        updateFields.hint = input.hint.trim();
    }

    const updatedProduct = await ProductModel.findByIdAndUpdate(
        productId,
        updateFields,
        { returnDocument: "after", runValidators: true },
    ).exec();

    if (!updatedProduct) {
        throw new HttpError(404, 'Product not found.');
    }
    return updatedProduct;
}