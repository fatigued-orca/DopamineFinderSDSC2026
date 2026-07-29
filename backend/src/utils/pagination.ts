import { HttpError } from './httpError';

export interface PaginationParams {
	page: number;
	limit: number;
	skip: number;
}

export interface PaginatedResult<T> {
	data: T[];
	totalCount: number;
	totalPages: number;
	currentPage: number;
}

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export function parsePagination(query: Record<string, unknown>): PaginationParams {
	const { page: rawPage, limit: rawLimit } = query;

	const page = rawPage === undefined ? DEFAULT_PAGE : Number(rawPage);
	const limit = rawLimit === undefined ? DEFAULT_LIMIT : Number(rawLimit);

	if (!Number.isInteger(page) || page < 1) {
		throw new HttpError(400, 'page must be a positive integer.');
	}

	if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
		throw new HttpError(400, `limit must be a positive integer no greater than ${MAX_LIMIT}.`);
	}

	return { page, limit, skip: (page - 1) * limit };
}

export function buildPaginatedResult<T>(data: T[], totalCount: number, { page, limit }: PaginationParams): PaginatedResult<T> {
	return {
		data,
		totalCount,
		totalPages: Math.ceil(totalCount / limit),
		currentPage: page,
	};
}
