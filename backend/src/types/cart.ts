export interface CartItemResponse {
	productId: string;
	name: string;
	price: number;
	listingImageURL?: string;
	quantity: number;
	lineTotal: number;
	addedAt: Date;
	updatedAt: Date;
}

export interface CartResponse {
	id: string;
	userId: string;
	items: CartItemResponse[];
	itemCount: number;
	subtotal: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface AddCartItemInput {
	productId: string;
	quantity?: number;
}

export interface UpdateCartItemInput {
	quantity: number;
}

export interface CartActionResponse {
	message: string;
	cart: CartResponse;
}
