import type { ProductView } from '../types/product';

const BASE_URL = import.meta.env.VITE_API_URL;

if (!BASE_URL) {
	throw new Error('VITE_API_URL is not set. Add it to your .env file (e.g. VITE_API_URL=http://localhost:3000).');
}

export class ApiError extends Error {
	constructor(
		public status: number,
		message: string,
	) {
		super(message);
	}
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
	const response = await fetch(`${BASE_URL}${path}`, {
		headers: { 'Content-Type': 'application/json' },
		...init,
	});

	if (!response.ok) {
		let message = response.statusText;
		try {
			const body = await response.json();
			message = body.error ?? message;
		} catch {
			// fall back to the HTTP status text if the body isn't JSON
		}
		throw new ApiError(response.status, message);
	}

	return response.json() as Promise<T>;
}

export function getProductById(productId: string): Promise<ProductView> {
	return request<ProductView>(`/api/products/${productId}`);
}
