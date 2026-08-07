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
	'Miscellaneous',
	'Beauty And Personal Care',
	'Electronics',
	'Grocery And Pantry',
	'Home And Furniture',
	'Home Decor',
	'Kitchen And Dining',
	"Men's Clothing",
	"Men's Footwear",
	'Watches And Accessories',
] as const;

export type DepartmentTypes = (typeof DEPARTMENT_TYPES)[number];