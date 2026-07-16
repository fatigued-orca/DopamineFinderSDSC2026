import type { DepartmentTypes } from '../types/productTypes';

const DEFAULT_DEPARTMENT: DepartmentTypes = 'Miscellaneous';

const PRODUCT_IMAGE_GROUP_TO_DEPARTMENT = {
	beauty: 'Beauty And Personal Care',
	fragrances: 'Beauty And Personal Care',
	furniture: 'Home And Furniture',
	groceries: 'Grocery And Pantry',
	'home-decoration': 'Home Decor',
	'kitchen-accessories': 'Kitchen And Dining',
	laptops: 'Electronics',
	'mens-shirts': "Men's Clothing",
	'mens-shoes': "Men's Footwear",
	'mens-watches': 'Watches And Accessories',
	'mobile-accessories': 'Electronics',
} as const;

const PRODUCT_IMAGE_GROUP_REGEX = /\/product-images\/([^/]+)\//;

function extractProductImageGroup(listingImageURL: string): string | undefined {
	const match = listingImageURL.match(PRODUCT_IMAGE_GROUP_REGEX);
	return match?.[1];
}

export function getDepartmentForProduct(input: { listingImageURL?: string; name?: string }): DepartmentTypes {
	if (typeof input.listingImageURL === 'string') {
		const imageGroup = extractProductImageGroup(input.listingImageURL);
		if (
			imageGroup
			&& Object.prototype.hasOwnProperty.call(PRODUCT_IMAGE_GROUP_TO_DEPARTMENT, imageGroup)
		) {
			return PRODUCT_IMAGE_GROUP_TO_DEPARTMENT[imageGroup as keyof typeof PRODUCT_IMAGE_GROUP_TO_DEPARTMENT];
		}
	}

	return DEFAULT_DEPARTMENT;
}
