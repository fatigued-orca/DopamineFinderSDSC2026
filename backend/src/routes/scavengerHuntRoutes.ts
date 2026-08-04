import { Router } from 'express';
import { createScavengerHuntChallenge } from '../services/scavengerHuntService';
import ScavengerChallengeModel from '../models/scavengerChallenge';
import { ProductModel } from '../models/productModel';
import {
  getAllCompletions,
  getCompletionCountByUser,
  getActiveCompletionForUser,
  createScavengerHuntCompletion
} from '../controllers/scavengerHuntCompletionController';
import { requireAuth } from '../middleware/requireAuth';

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

// GET route to fetch the hint and time remaining of the current scavenger hunt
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
    
    // Calculate time remaining
    const now = new Date();
    const timeDiffMs = currentChallenge.expiresAt.getTime() - now.getTime();
    
    let hours = 0;
    let minutes = 0;
    
    if (timeDiffMs > 0) {
      hours = Math.floor(timeDiffMs / (1000 * 60 * 60));
      minutes = Math.floor((timeDiffMs % (1000 * 60 * 60)) / (1000 * 60));
    }
    
    // Return hint and time remaining
    res.status(200).json({ 
      hint: product.hint,
      timeRemaining: {
        hours,
        minutes
      },
      expiresAt: currentChallenge.expiresAt
    });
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

// GET /scavenger-hunt/completions - Fetch all scavenger hunt completions
scavengerHuntRoutes.get('/completions', getAllCompletions);

// GET /scavenger-hunt/completions/count - Fetch total completion count for a particular user (requires authentication)
scavengerHuntRoutes.get('/completions/count', requireAuth, getCompletionCountByUser);

// GET /scavenger-hunt/completions/active - Fetch scavenger hunt completion for a particular user for currently active scavenger hunt (requires authentication)
scavengerHuntRoutes.get('/completions/active', requireAuth, getActiveCompletionForUser);

// POST /scavenger-hunt/completions - Record a scavenger hunt completion for the authenticated user (requires authentication)
scavengerHuntRoutes.post('/completions', requireAuth, createScavengerHuntCompletion);

export { scavengerHuntRoutes };
