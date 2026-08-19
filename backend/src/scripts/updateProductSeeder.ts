import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import { DATABASE_URL } from '../config';
import { ProductModel } from '../models/productModel';
import type { DepartmentTypes } from '../types/productTypes';

type SeedProduct = {
	name: string;
	description: string;
	price: number;
	listingImageURL?: string;
	department: DepartmentTypes;
};

function isSeedProduct(value: unknown): value is SeedProduct {
	if (typeof value !== 'object' || value === null) {
		return false;
	}

	const candidate = value as Record<string, unknown>;

	return (
		typeof candidate.name === 'string'
		&& typeof candidate.description === 'string'
		&& typeof candidate.price === 'number'
		&& (candidate.listingImageURL === undefined || typeof candidate.listingImageURL === 'string')
		&& typeof candidate.department === 'string'
	);

}

async function loadSeedProducts(): Promise<SeedProduct[]> {
	const seedFilePath = path.join(__dirname, 'products_12k.json');
	//const seedFilePath = path.join(__dirname, 'dev_products_seed.json');
	const rawSeedFile = await fs.readFile(seedFilePath, 'utf8');
	const parsedSeedFile: unknown = JSON.parse(rawSeedFile);

	if (!Array.isArray(parsedSeedFile)) {
		throw new Error('Seed file must contain an array of products.');
	}

	if (!parsedSeedFile.every(isSeedProduct)) {
		throw new Error('Seed file contains an invalid product entry.');
	}

	return parsedSeedFile;
}

async function seedProducts(): Promise<void> {
	await mongoose.connect(DATABASE_URL);

	try {
		const seedProducts = await loadSeedProducts();

		// Update existing products or insert new ones
		let count = 0;
		for (const seedProduct of seedProducts) {
			await ProductModel.findOneAndUpdate(
				{ name: seedProduct.name }, // Find by name
				seedProduct, // Update with new values
				{ upsert: true, returnDocument: 'after' } // Create if doesn't exist, return updated document
			);
			count++;
			process.stdout.write(`\r=== Products Processed: ${count} ===`);
		}

		console.log(`\nProcessed ${seedProducts.length} products (updated or inserted).`);
	} finally {
		await mongoose.disconnect();
	}
}

seedProducts().catch((error: unknown) => {
	console.error('Failed to seed products:', error);
	process.exit(1);
});