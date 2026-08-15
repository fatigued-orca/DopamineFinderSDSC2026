import { ProductModel } from '../models/productModel';
import ScavengerHuntModel from '../models/scavengerHunt';
import ScavengerHuntSession from '../models/scavengerHuntSession';
import mongoose from 'mongoose';
import { Types } from 'mongoose';
import { createCardFlipGame } from './cardFlipGameService';

const defaultRewardEXP = 500;

async function selectRandomProduct(){
    // Find all products that have a non-empty "hint" field
    const productsWithHints = await ProductModel.find({
        $and: [
            { hint: { $exists: true } },
            { hint: { $ne: null } },
            { hint: { $ne: "" } }
        ]
    }).exec();
    
    // If no products with hints found, return null
    if (productsWithHints.length === 0) {
        return null;
    }
    
    // Randomly select one product
    const randomIndex = Math.floor(Math.random() * productsWithHints.length);
    const selectedProduct = productsWithHints[randomIndex];
    
    // Return the ID of the selected product as ObjectId
    return selectedProduct._id;
}

export async function createScavengerHuntChallenge() {
    // Clear all existing scavenger challenge documents
    await ScavengerHuntModel.deleteMany({});
    // Clear all existing scavenger hunt session documents
    await ScavengerHuntSession.deleteMany({});
    
    // Select a random product with hints
    const productId = await selectRandomProduct();
    
    if (!productId) {
        return null;
    }
    
    // Calculate expiration date (24 hours from now)
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);
    
    // Create new scavenger challenge using Mongoose create function
    const challenge = await ScavengerHuntModel.create({
        date: new Date(),
        productId: productId,
        rewardXP: defaultRewardEXP,
        expiresAt: expiresAt
    });

    await createCardFlipGame(expiresAt);
    
    return challenge;
}

export async function findScavengerHuntSessionsByUserId(userId: string) {
  return await ScavengerHuntSession.find({ userId: new mongoose.Types.ObjectId(userId) });
}
