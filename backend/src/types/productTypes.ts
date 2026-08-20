export interface ProductInput {
    name: string;
    description: string;
    price: number;
    listingImageURL?: string;
    department: DepartmentTypes;
}

export interface ProductResponse {
    id: string;
    name: string;
    description: string;
    price: number;
    listingImageURL?: string;
    department: DepartmentTypes;
    hint?: string;
    createdAt: Date;
    updatedAt: Date;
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

export type DepartmentTypes = (typeof DEPARTMENT_TYPES)[number];