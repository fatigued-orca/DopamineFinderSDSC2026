export type DepartmentType =
  | "Miscellaneous"
  | "Beauty And Personal Care"
  | "Electronics"
  | "Grocery And Pantry"
  | "Home And Furniture"
  | "Home Decor"
  | "Kitchen And Dining"
  | "Men's Clothing"
  | "Men's Footwear"
  | "Watches And Accessories";

export interface ProductView {
  id: string;
  name: string;
  description: string;
  price: number;
  listingImageURL?: string;
  department: string;
  createdAt: string;
  updatedAt: string;
}

export const DEPARTMENT_TYPES = [
  "Miscellaneous",
  "Beauty And Personal Care",
  "Electronics",
  "Grocery And Pantry",
  "Home And Furniture",
  "Home Decor",
  "Kitchen And Dining",
  "Men's Clothing",
  "Men's Footwear",
  "Watches And Accessories",
] as const;

export type DepartmentType = (typeof DEPARTMENT_TYPES)[number];

// Strict frontend domain schema — exactly id, name, description, price,
// imageUrl, department. The backend still wires _id/listingImageURL over
// the network; api/products.ts maps the raw response into this shape.
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
  department: DepartmentType;
}

// Matches backend/src/utils/pagination.ts's PaginatedResult<T>.
export interface PaginatedResult<T> {
  data: T[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

export interface ProductListQuery {
  page: number;
  limit: number;
  search?: string;
  department?: DepartmentType;
}
