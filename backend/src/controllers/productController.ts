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
import { DEPARTMENT_TYPES, type DepartmentTypes } from '../types/productTypes';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';
import { parsePagination } from '../utils/pagination';

function parseProductListFilters(query: Request['query']) {
	const { search, department } = query;

	const { sort } = query;

	if (search !== undefined && typeof search !== 'string') {
		throw new HttpError(400, 'search query parameter must be a string.');
	}

	if (department !== undefined) {
		if (typeof department !== 'string' || !DEPARTMENT_TYPES.includes(department as DepartmentTypes)) {
			throw new HttpError(400, `department must be one of: ${DEPARTMENT_TYPES.join(', ')}.`);
		}
	}

	if (sort !== undefined && typeof sort !== 'string') {
		throw new HttpError(400, 'sort query parameter must be a string.');
	}

	if (sort !== undefined && !['shuffle', 'newest'].includes(sort)) {
		throw new HttpError(400, 'sort must be one of: shuffle, newest.');
	}

	return {
		search: search as string | undefined,
		department: department as DepartmentTypes | undefined,
		sort: (sort as 'shuffle' | 'newest') | undefined,
	};
}

export const getAllProducts = asyncHandler(async (request: Request, response: Response) => {
	const pagination = parsePagination(request.query);
	const filters = parseProductListFilters(request.query);
	const products = await listProducts(pagination, filters);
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

	const pagination = parsePagination(request.query);
	// forward sort if provided
	const sort = (request.query.sort as 'shuffle' | 'newest') | undefined;
	const products = await listProductsByNameFilter(name, pagination, sort ?? 'shuffle');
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

	const pagination = parsePagination(request.query);
	const sort = (request.query.sort as 'shuffle' | 'newest') | undefined;
	const products = await listProductsByPriceRangeFilter(parsedMinPrice, parsedMaxPrice, pagination, sort ?? 'shuffle');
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