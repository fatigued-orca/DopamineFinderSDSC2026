import type { Request, Response } from 'express';
import {
	createProduct,
	deleteProduct,
	getProductById,
	listProducts,
	listProductsByNameFilter,
	listProductsByPriceRangeFilter,
	updateProduct,
} from '../services/productServices';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';

export const getAllProducts = asyncHandler(async (_request: Request, response: Response) => {
	const products = await listProducts();
	response.json(products);
});

export const createProductController = asyncHandler(async (request: Request, response: Response) => {
	const createdProduct = await createProduct(request.body);
	response.status(201).json(createdProduct);
});

export const editProduct = asyncHandler(async (request: Request, response: Response) => {
	const { productId } = request.params;

	if (Array.isArray(productId)) {
		throw new HttpError(400, 'Invalid product id.');
	}

	const updatedProduct = await updateProduct(productId, request.body);
	response.json(updatedProduct);
});

export const deleteProductController = asyncHandler(async (request: Request, response: Response) => {
	const { productId } = request.params;

	if (Array.isArray(productId)) {
		throw new HttpError(400, 'Invalid product id.');
	}

	const deletedProduct = await deleteProduct(productId);
	response.json(deletedProduct);
});

export const getProductsByNameFilter = asyncHandler(async (request: Request, response: Response) => {
	const { name } = request.query;

	if (typeof name !== 'string' || name.trim().length === 0) {
		throw new HttpError(400, 'name query parameter is required.');
	}

	const products = await listProductsByNameFilter(name);
	response.json(products);
});

export const getProductsByPriceRangeFilter = asyncHandler(async (request: Request, response: Response) => {
	const { minPrice, maxPrice } = request.query;

	if (typeof minPrice !== 'string' || typeof maxPrice !== 'string') {
		throw new HttpError(400, 'minPrice and maxPrice query parameters are required.');
	}

	const parsedMinPrice = Number(minPrice);
	const parsedMaxPrice = Number(maxPrice);

	if (Number.isNaN(parsedMinPrice) || Number.isNaN(parsedMaxPrice)) {
		throw new HttpError(400, 'minPrice and maxPrice must be valid numbers.');
	}

	if (parsedMinPrice > parsedMaxPrice) {
		throw new HttpError(400, 'minPrice must be less than or equal to maxPrice.');
	}

	const products = await listProductsByPriceRangeFilter(parsedMinPrice, parsedMaxPrice);
	response.json(products);
});

export const getProduct = asyncHandler(async (request: Request, response: Response) => {
	const { productId } = request.params;

	if (Array.isArray(productId)) {
		throw new HttpError(400, 'Invalid product id.');
	}

	const product = await getProductById(productId);
	response.json(product);
});