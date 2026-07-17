import { request } from "./client";
import type { CartActionView, CartView } from "../types/cart";

export function getCart(userId: string): Promise<CartView> {
  return request<CartView>(`/api/cart/${userId}`);
}

export function addCartItem(userId: string, productId: string, quantity = 1): Promise<CartActionView> {
  return request<CartActionView>(`/api/cart/${userId}/items`, {
    method: "POST",
    body: JSON.stringify({ productId, quantity }),
  });
}

export function updateCartItem(userId: string, productId: string, quantity: number): Promise<CartActionView> {
  return request<CartActionView>(`/api/cart/${userId}/items/${productId}`, {
    method: "PUT",
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItem(userId: string, productId: string): Promise<CartActionView> {
  return request<CartActionView>(`/api/cart/${userId}/items/${productId}`, {
    method: "DELETE",
  });
}

export function clearCart(userId: string): Promise<CartActionView> {
  return request<CartActionView>(`/api/cart/${userId}`, {
    method: "DELETE",
  });
}
