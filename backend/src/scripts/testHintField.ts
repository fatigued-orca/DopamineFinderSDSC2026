import mongoose from 'mongoose';
import { DATABASE_URL } from '../config';
import { ProductModel } from '../models/productModel';

async function testHintField(): Promise<void> {
    await mongoose.connect(DATABASE_URL);

    try {
        // Create a test product with hint
        const testProduct = await ProductModel.create({
            name: "Test Product with Hint",
            description: "This is a test product to verify hint field functionality",
            price: 29.99,
            department: "Beauty And Personal Care",
            hint: "This is a test hint for the scavenger hunt"
        });

        console.log("Created test product with hint:", testProduct);

        // Retrieve the product to verify the hint field
        const retrievedProduct = await ProductModel.findById(testProduct._id);
        
        if (retrievedProduct && retrievedProduct.hint) {
            console.log("✓ Hint field successfully stored and retrieved:", retrievedProduct.hint);
        } else {
            console.log("✗ Hint field not found or empty");
        }

        // Update the hint
        const updatedProduct = await ProductModel.findByIdAndUpdate(
            testProduct._id,
            { hint: "Updated test hint for scavenger hunt" },
            { returnDocument: "after" }
        );

        if (updatedProduct && updatedProduct.hint) {
            console.log("✓ Hint field successfully updated:", updatedProduct.hint);
        } else {
            console.log("✗ Failed to update hint field");
        }

        // Clean up test product
        await ProductModel.findByIdAndDelete(testProduct._id);
        console.log("✓ Test product cleaned up");

    } catch (error) {
        console.error("Error testing hint field:", error);
    } finally {
        await mongoose.disconnect();
    }
}

// Run the test
if (require.main === module) {
    testHintField().catch((error: unknown) => {
        console.error('Test failed:', error);
        process.exit(1);
    });
}

export { testHintField };