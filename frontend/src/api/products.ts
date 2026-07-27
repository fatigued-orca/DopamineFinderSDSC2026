import { request } from "./client";
import type { ProductView } from "../types/product";

export { ApiError } from "./client";

export function listProducts(): Promise<ProductView[]> {
  return request<ProductView[]>("/api/products");
}

export function getProductById(productId: string): Promise<ProductView> {
  return request<ProductView>(`/api/products/${productId}`);
}
