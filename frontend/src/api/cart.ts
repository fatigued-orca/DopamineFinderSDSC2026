import { request } from "./client";
import type { CartActionView, CartView } from "../types/cart";

export function getCart(): Promise<CartView> {
  return request<CartView>("/api/cart");
}

export function addCartItem(productId: string, quantity = 1): Promise<CartActionView> {
  return request<CartActionView>("/api/cart/items", {
    method: "POST",
    body: JSON.stringify({ productId, quantity }),
  });
}

export function updateCartItem(productId: string, quantity: number): Promise<CartActionView> {
  return request<CartActionView>(`/api/cart/items/${productId}`, {
    method: "PUT",
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItem(productId: string): Promise<CartActionView> {
  return request<CartActionView>(`/api/cart/items/${productId}`, {
    method: "DELETE",
  });
}

export function clearCart(): Promise<CartActionView> {
  return request<CartActionView>("/api/cart", {
    method: "DELETE",
  });
}
