import type { DepartmentType, PaginatedResult, Product, ProductListQuery, ProductView } from "../types/product";
import { ApiError } from "./shipments";

export { ApiError } from "./shipments";

const BASE_URL = import.meta.env.VITE_API_URL;

if (!BASE_URL) {
  throw new Error("VITE_API_URL is not set. Add it to your .env file (e.g. VITE_API_URL=http://localhost:3000).");
}

// The actual wire shape from GET /api/products — a serialized Mongoose
// ProductDocument (_id, listingImageURL), not the frontend's strict schema.
interface RawProduct {
  _id: string;
  name: string;
  description: string;
  price: number;
  listingImageURL?: string;
  department: DepartmentType;
}

function toProduct(raw: RawProduct): Product {
  return {
    id: raw._id,
    name: raw.name,
    description: raw.description,
    price: raw.price,
    imageUrl: raw.listingImageURL,
    department: raw.department,
  };
}

function toProductView(raw: RawProduct): ProductView {
  return {
    id: raw._id,
    name: raw.name,
    description: raw.description,
    price: raw.price,
    listingImageURL: raw.listingImageURL,
    department: raw.department,
    createdAt: '',
    updatedAt: '',
  };
}

export async function listProducts(query: ProductListQuery, signal?: AbortSignal): Promise<PaginatedResult<Product>> {
  const params = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
  });

  if (query.search) params.set("search", query.search);
  if (query.department) params.set("department", query.department);

  const raw = await request<PaginatedResult<RawProduct>>(`/api/products?${params.toString()}`, { signal });
  return { ...raw, data: raw.data.map(toProduct) };
}

export function getProductById(productId: string): Promise<ProductView> {
  return request<RawProduct>(`/api/products/${productId}`).then(toProductView);
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });

  if (!response.ok) {
    let message = response.statusText;
    try {
      const body = await response.json();
      message = body.error ?? message;
    } catch {
      // response body wasn't JSON — fall back to the status text
    }
    throw new ApiError(response.status, message);
  }

  return response.json() as Promise<T>;
}

