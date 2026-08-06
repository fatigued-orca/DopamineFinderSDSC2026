import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import { DATABASE_URL } from '../config';
import { ProductModel } from '../models/productModel';
import type { DepartmentTypes } from '../types/productTypes';

// Define the structure for hints data
type HintData = {
    productId: string;
    hint: string;
};

// Define the structure for product hints mapping
type ProductHintMapping = {
    [productId: string]: string;
};

async function loadHintsFromFile(): Promise<HintData[]> {
    const hintsFilePath = path.join(__dirname, 'product_hints.json');
    
    try {
        const rawHintsFile = await fs.readFile(hintsFilePath, 'utf8');
        const parsedHintsFile: unknown = JSON.parse(rawHintsFile);

        // Validate that it's an array of HintData objects
        if (!Array.isArray(parsedHintsFile)) {
            throw new Error('Hints file must contain an array of hint objects.');
        }

        // Validate each hint object
        for (const item of parsedHintsFile) {
            if (typeof item !== 'object' || item === null) {
                throw new Error('Each hint must be an object.');
            }
            
            const hintItem = item as Record<string, unknown>;
            
            if (typeof hintItem.productId !== 'string' || !hintItem.productId.trim()) {
                throw new Error('Each hint must have a valid productId.');
            }
            
            if (typeof hintItem.hint !== 'string' || !hintItem.hint.trim()) {
                throw new Error('Each hint must have a valid hint string.');
            }
        }

        return parsedHintsFile as HintData[];
    } catch (error) {
        if (error instanceof Error && error.message.includes('ENOENT')) {
            throw new Error(`Hints file not found at ${hintsFilePath}. Please create the file with hint data.`);
        }
        throw error;
    }
}

async function loadHintsFromNameMapping(): Promise<ProductHintMapping> {
    const hintsFilePath = path.join(__dirname, 'product_hints_by_name.json');
    
    try {
        const rawHintsFile = await fs.readFile(hintsFilePath, 'utf8');
        const parsedHintsFile: unknown = JSON.parse(rawHintsFile);

        // Validate that it's an object mapping product names to hints
        if (typeof parsedHintsFile !== 'object' || parsedHintsFile === null) {
            throw new Error('Hints file must contain an object mapping product names to hints.');
        }

        const mapping = parsedHintsFile as ProductHintMapping;
        
        // Validate that all values are strings
        for (const [key, value] of Object.entries(mapping)) {
            if (typeof value !== 'string') {
                throw new Error(`Hint for product "${key}" must be a string.`);
            }
        }

        return mapping;
    } catch (error) {
        if (error instanceof Error && error.message.includes('ENOENT')) {
            throw new Error(`Hints file not found at ${hintsFilePath}. Please create the file with hint data.`);
        }
        throw error;
    }
}

async function updateProductHintsByProductId(): Promise<void> {
    await mongoose.connect(DATABASE_URL);

    try {
        const hintsData = await loadHintsFromFile();
        let successCount = 0;
        let errorCount = 0;

        console.log(`Updating hints for ${hintsData.length} products...`);

        for (const { productId, hint } of hintsData) {
            try {
                const updatedProduct = await ProductModel.findByIdAndUpdate(
                    productId,
                    { hint: hint.trim() },
                    { returnDocument: "after", runValidators: true }
                ).exec();

                if (updatedProduct) {
                    console.log(`✓ Updated hint for product ID: ${productId}`);
                    successCount++;
                } else {
                    console.log(`✗ Product not found for ID: ${productId}`);
                    errorCount++;
                }
            } catch (error) {
                console.error(`✗ Error updating hint for product ID ${productId}:`, error);
                errorCount++;
            }
        }

        console.log(`\nUpdate completed!`);
        console.log(`Successfully updated: ${successCount} products`);
        console.log(`Errors: ${errorCount} products`);
    } finally {
        await mongoose.disconnect();
    }
}

async function updateProductHintsByName(): Promise<void> {
    await mongoose.connect(DATABASE_URL);

    try {
        const hintsMapping = await loadHintsFromNameMapping();
        let successCount = 0;
        let errorCount = 0;

        console.log(`Updating hints for products by name...`);

        for (const [productName, hint] of Object.entries(hintsMapping)) {
            try {
                const updatedProduct = await ProductModel.findOneAndUpdate(
                    { name: productName.trim() },
                    { hint: hint.trim() },
                    { returnDocument: "after", runValidators: true }
                ).exec();

                if (updatedProduct) {
                    console.log(`✓ Updated hint for product name: "${productName}"`);
                    successCount++;
                } else {
                    console.log(`✗ Product not found for name: "${productName}"`);
                    errorCount++;
                }
            } catch (error) {
                console.error(`✗ Error updating hint for product name "${productName}":`, error);
                errorCount++;
            }
        }

        console.log(`\nUpdate completed!`);
        console.log(`Successfully updated: ${successCount} products`);
        console.log(`Errors: ${errorCount} products`);
    } finally {
        await mongoose.disconnect();
    }
}

// Main function to run the appropriate update method
async function main(): Promise<void> {
    const updateMethod = process.argv[2]?.toLowerCase();

    if (updateMethod === 'by-id') {
        await updateProductHintsByProductId();
    } else if (updateMethod === 'by-name') {
        await updateProductHintsByName();
    } else {
        console.log('Usage: npm run update-hints [by-id|by-name]');
        console.log('  by-id - Update hints using product IDs');
        console.log('  by-name - Update hints using product names');
        process.exit(1);
    }
}

// Run the script if called directly
if (require.main === module) {
    main().catch((error: unknown) => {
        console.error('Failed to update product hints:', error);
        process.exit(1);
    });
}

export { updateProductHintsByProductId, updateProductHintsByName };