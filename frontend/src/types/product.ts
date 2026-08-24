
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
    'Arts, Crafts & Sewing',
    'Automotive Care & Tools',
    'Automotive Parts & Accessories',
    'Baby Clothing & Nursery',
    'Baby Feeding & Diapering',
    'Baby Safety & Travel',
    'Bath & Bedding',
    'Beauty & Personal Care',
    "Boys' Fashion",
    'Cameras & Photography',
    'Cell Phones & Accessories',
    'Computers & Accessories',
    'Consumer Electronics',
    'Gifts & Party Supplies',
    "Girls' Fashion",
    'Hardware & Building',
    'Health & Wellness',
    'Home Appliances',
    'Home Audio & Theater',
    'Home Decor',
    'Home Furniture',
    'Household Cleaning & Organization',
    'Industrial Equipment',
    'Kitchen & Dining',
    'Lab & Scientific',
    'Lighting',
    'Medical & Professional Care',
    "Men's Fashion",
    'Office & Stationery',
    'Outdoor Recreation',
    'Pet Supplies',
    'Plumbing & HVAC',
    'Smart Home',
    'Sports & Fitness',
    'Tools',
    'Toys & Games',
    'Travel & Luggage',
    'Video Games',
    'Wearables & GPS',
    "Women's Fashion"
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
