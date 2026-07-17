import { request } from "./client";
import type { ProductView } from "../types/product";

export function listProducts(): Promise<ProductView[]> {
  return request<ProductView[]>("/api/products");
}
