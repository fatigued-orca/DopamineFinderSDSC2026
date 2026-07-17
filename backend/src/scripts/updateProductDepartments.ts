import mongoose from 'mongoose';
import { DATABASE_URL } from '../config';
import { ProductModel } from '../models/productModel';
import { getDepartmentForProduct } from '../utils/productDepartment';

async function updateProductDepartments(): Promise<void> {
	await mongoose.connect(DATABASE_URL);

	try {
		const products = await ProductModel.find().exec();
		let updatedCount = 0;
		let skippedCount = 0;

		for (const product of products) {
			const department = getDepartmentForProduct({
				listingImageURL: product.listingImageURL,
				name: product.name,
			});

			if (product.department === department) {
				skippedCount += 1;
				continue;
			}

			product.department = department;
			await product.save();
			updatedCount += 1;
		}

		console.log(`Updated ${updatedCount} products and left ${skippedCount} unchanged.`);
	} finally {
		await mongoose.disconnect();
	}
}

updateProductDepartments().catch((error: unknown) => {
	console.error('Failed to update product departments:', error);
	process.exit(1);
});