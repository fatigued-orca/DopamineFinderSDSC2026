import { Router } from 'express';
import { createScavengerHuntChallenge } from '../services/scavengerHuntService';
import ScavengerChallengeModel from '../models/scavengerChallenge';
import { ProductModel } from '../models/productModel';

const scavengerHuntRoutes = Router();

// GET route to get all current ScavengerChallenge documents
scavengerHuntRoutes.get('/', async (req, res) => {
  try {
    const challenges = await ScavengerChallengeModel.find({});
    res.status(200).json(challenges);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching scavenger hunt challenges', error });
  }
});

// GET route to fetch the hint of the current scavenger hunt
scavengerHuntRoutes.get('/hint', async (req, res) => {
  try {
    // Find the most recent scavenger hunt challenge
    const currentChallenge = await ScavengerChallengeModel.findOne({}).sort({ date: -1 });
    
    if (!currentChallenge) {
      return res.status(404).json({ message: 'No current scavenger hunt challenge found' });
    }
    
    // Get the product referenced by this challenge
    const product = await ProductModel.findById(currentChallenge.productId);
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    // Return just the hint field
    res.status(200).json({ hint: product.hint });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching scavenger hunt hint', error });
  }
});

// POST route to create a new scavenger hunt challenge
scavengerHuntRoutes.post('/', async (req, res) => {
  try {
    const newChallenge = await createScavengerHuntChallenge();
    if (newChallenge) {
      res.status(201).json(newChallenge);
    } else {
      res.status(400).json({ message: 'Failed to create scavenger hunt challenge' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error creating scavenger hunt challenge', error });
  }
});

export { scavengerHuntRoutes };
