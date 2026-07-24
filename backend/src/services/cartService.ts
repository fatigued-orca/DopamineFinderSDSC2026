import { Types } from 'mongoose';
import { CartModel, type CartDocument } from '../models/cart';
import { ProductModel } from '../models/productModel';
import type { AddCartItemInput, CartActionResponse, CartResponse, UpdateCartItemInput } from '../types/cart';
import { HttpError } from '../utils/httpError';

function assertValidObjectId(id: string, label: string): void {
	if (!Types.ObjectId.isValid(id)) {
		throw new HttpError(400, `Invalid ${label} id.`);
	}
}

function toCartResponse(cart: CartDocument): CartResponse {
	const items = cart.items.map((item) => {
		const lineTotal = Math.round((item.price * item.quantity + Number.EPSILON) * 100) / 100;

		return {
			productId: item.productId.toString(),
			name: item.name,
			price: item.price,
			listingImageURL: item.listingImageURL,
			quantity: item.quantity,
			lineTotal,
			addedAt: item.addedAt,
			updatedAt: item.updatedAt,
		};
	});

	return {
		id: cart.id,
		userId: cart.userId.toString(),
		items,
		itemCount: items.reduce((total, item) => total + item.quantity, 0),
		subtotal: Math.round((items.reduce((total, item) => total + item.lineTotal, 0) + Number.EPSILON) * 100) / 100,
		createdAt: cart.createdAt,
		updatedAt: cart.updatedAt,
	};
}

async function getOrCreateCart(userId: string): Promise<CartDocument> {
	assertValidObjectId(userId, 'user');

	const userObjectId = new Types.ObjectId(userId);
	const existingCart = await CartModel.findOne({ userId: userObjectId }).exec();

	if (existingCart) {
		return existingCart;
	}

	return CartModel.create({
		userId: userObjectId,
		items: [],
	});
}

async function refreshCartFromCatalog(cart: CartDocument): Promise<void> {
	if (cart.items.length === 0) {
		return;
	}

	const products = await ProductModel.find({
		_id: { $in: cart.items.map((item) => item.productId) },
	}).exec();
	const productsById = new Map(products.map((product) => [product.id, product]));
	let changed = false;

	for (let index = cart.items.length - 1; index >= 0; index -= 1) {
		const item = cart.items[index];
		const product = productsById.get(item.productId.toString());

		if (!product) {
			cart.items.splice(index, 1);
			changed = true;
			continue;
		}

		if (
			item.name !== product.name ||
			item.price !== product.price ||
			item.listingImageURL !== product.listingImageURL
		) {
			item.name = product.name;
			item.price = product.price;
			item.listingImageURL = product.listingImageURL;
			item.updatedAt = new Date();
			changed = true;
		}
	}

	if (changed) {
		await cart.save();
	}
}

export async function getCartForUser(userId: string): Promise<CartResponse> {
	const cart = await getOrCreateCart(userId);
	await refreshCartFromCatalog(cart);
	return toCartResponse(cart);
}

export async function addItemToCart(userId: string, input: AddCartItemInput): Promise<CartActionResponse> {
	assertValidObjectId(input.productId, 'product');

	const quantityToAdd = input.quantity ?? 1;
	const product = await ProductModel.findById(input.productId).exec();

	if (!product) {
		throw new HttpError(404, 'Product not found.');
	}

	const cart = await getOrCreateCart(userId);
	await refreshCartFromCatalog(cart);
	const now = new Date();
	const productObjectId = new Types.ObjectId(input.productId);
	const existingItem = cart.items.find((item) => item.productId.equals(productObjectId));

	if (existingItem) {
		existingItem.quantity += quantityToAdd;
		existingItem.name = product.name;
		existingItem.price = product.price;
		existingItem.listingImageURL = product.listingImageURL;
		existingItem.updatedAt = now;
	} else {
		cart.items.push({
			productId: productObjectId,
			name: product.name,
			price: product.price,
			listingImageURL: product.listingImageURL,
			quantity: quantityToAdd,
			addedAt: now,
			updatedAt: now,
		});
	}

	await cart.save();

	return {
		message: 'Item added to cart.',
		cart: toCartResponse(cart),
	};
}

export async function updateCartItemQuantity(
	userId: string,
	productId: string,
	input: UpdateCartItemInput,
): Promise<CartActionResponse> {
	assertValidObjectId(productId, 'product');

	const cart = await getOrCreateCart(userId);
	await refreshCartFromCatalog(cart);
	const productObjectId = new Types.ObjectId(productId);
	const existingItem = cart.items.find((item) => item.productId.equals(productObjectId));

	if (!existingItem) {
		throw new HttpError(404, 'Cart item not found.');
	}

	existingItem.quantity = input.quantity;
	existingItem.updatedAt = new Date();
	await cart.save();

	return {
		message: 'Cart item updated.',
		cart: toCartResponse(cart),
	};
}

export async function removeItemFromCart(userId: string, productId: string): Promise<CartActionResponse> {
	assertValidObjectId(productId, 'product');

	const cart = await getOrCreateCart(userId);
	await refreshCartFromCatalog(cart);
	const productObjectId = new Types.ObjectId(productId);
	const itemIndex = cart.items.findIndex((item) => item.productId.equals(productObjectId));

	if (itemIndex === -1) {
		throw new HttpError(404, 'Cart item not found.');
	}

	cart.items.splice(itemIndex, 1);
	await cart.save();

	return {
		message: 'Cart item removed.',
		cart: toCartResponse(cart),
	};
}

export async function clearCartForUser(userId: string): Promise<CartActionResponse> {
	const cart = await getOrCreateCart(userId);
	cart.items.splice(0, cart.items.length);
	await cart.save();

	return {
		message: 'Cart cleared.',
		cart: toCartResponse(cart),
	};
}
