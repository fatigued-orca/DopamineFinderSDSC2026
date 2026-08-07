import type { Request, Response } from 'express';
import {
  getAllScavengerHuntCompletions,
  getScavengerHuntCompletionCountByUser,
  getActiveScavengerHuntCompletionForUser,
} from '../services/scavengerHuntCompletionService';
import ScavengerHuntModel from '../models/scavengerHunt';
import scavengerHuntCompletionModel from '../models/scavengerHuntCompletion';
import ScavengerHuntSession from '../models/scavengerHuntSession';
import { asyncHandler } from '../utils/asyncHandler';
import type { AuthenticatedRequest } from '../middleware/requireAuth';
import { Types } from 'mongoose';
import { ProductModel } from '../models/productModel';
import { createScavengerHuntChallenge } from '../services/scavengerHuntService';

// GET /scavenger-hunt - Fetch all current ScavengerHunt documents. Development use only, not used in production.
export const getAllChallenges = asyncHandler(async (request: Request, response: Response) => {
  try {
    const challenges = await ScavengerHuntModel.find({});
    response.status(200).json(challenges);
  } catch (error) {
    response.status(500).json({ message: 'Error fetching scavenger hunt challenges', error });
  }
});

// GET /scavenger-hunt/hint - Fetch the hint and time remaining of the current scavenger hunt
export const getHint = asyncHandler(async (request: Request, response: Response) => {
  try {
    // Find the most recent scavenger hunt challenge
    const currentChallenge = await ScavengerHuntModel.findOne({}).sort({ date: -1 });
    
    if (!currentChallenge) {
      response.status(404).json({ message: 'No current scavenger hunt challenge found' });
      return;
    }
    
    // Get the product referenced by this challenge
    const product = await ProductModel.findById(currentChallenge.productId);
    
    if (!product) {
      response.status(404).json({ message: 'Product not found' });
      return;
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
    response.status(200).json({ 
      hint: product.hint,
      timeRemaining: {
        hours,
        minutes
      },
      expiresAt: currentChallenge.expiresAt
    });
  } catch (error) {
    response.status(500).json({ message: 'Error fetching scavenger hunt hint', error });
  }
});

// POST /scavenger-hunt - Create a new scavenger hunt challenge
export const createChallenge = asyncHandler(async (request: Request, response: Response) => {
  try {
    const newChallenge = await createScavengerHuntChallenge();
    if (newChallenge) {
      response.status(201).json(newChallenge);
    } else {
      response.status(400).json({ message: 'Failed to create scavenger hunt challenge' });
    }
  } catch (error) {
    response.status(500).json({ message: 'Error creating scavenger hunt challenge', error });
  }
});

// GET /scavenger-hunt/started - Check if user has started the current scavenger hunt challenge (requires authentication)
export const isScavengerHuntStarted = asyncHandler(async (request: Request, response: Response) => {
  try {
    const userId = (request as AuthenticatedRequest).userId;
    const sessions = await ScavengerHuntSession.find({ userId: new Types.ObjectId(userId) });
    response.status(200).json({ started: sessions.length > 0 });
  } catch (error) {
    response.status(500).json({ message: 'Error checking if scavenger hunt started', error });
  }
});

// POST /scavenger-hunt/start - Start a new scavenger hunt session for the user (requires authentication)
export const startScavengerHuntSession = asyncHandler(async (request: Request, response: Response) => {
  try {
    const userId = (request as AuthenticatedRequest).userId;
    const sessions = await ScavengerHuntSession.find({ userId: new Types.ObjectId(userId) });
    if (sessions.length > 0) {
      response.status(400).json({ message: 'User has already started a scavenger hunt session' });
      return;
    }
    const newSession = await ScavengerHuntSession.create({ userId: new Types.ObjectId(userId) } as any);
    response.status(201).json(newSession);
  } catch (error) {
    response.status(500).json({ message: 'Error starting scavenger hunt session', error });
  }
});

// GET /scavenger-hunt/current - Fetch the current scavenger hunt challenge
export const getCurrentChallengeDetails = asyncHandler(async (request: Request, response: Response) => {
  try {
    const completion = await getActiveScavengerHuntCompletionForUser((request as AuthenticatedRequest).userId);
    if(!completion){
      response.status(404).json({ message: 'User needs to have completed the current scavenger hunt to request the current challenge' });
      return;
    }
    const currentChallenge = await ScavengerHuntModel.findOne({}).sort({ date: -1 });
    if (!currentChallenge) {
      response.status(404).json({ message: 'No current scavenger hunt challenge found' });
      return;
    }
    // Get the product referenced by this challenge
    const product = await ProductModel.findById(currentChallenge.productId);
    
    if (!product) {
      response.status(404).json({ message: 'Product not found' });
      return;
    }
    
    // Create currentChallengeDetails with product name and image URL
    const currentChallengeDetails = {
      productName: product.name,
      productImageURL: product.listingImageURL
    };
    
    response.status(200).json(currentChallengeDetails);
  } catch (error) {
    response.status(500).json({ message: 'Error fetching current scavenger hunt challenge', error });
  }
});

// GET /scavenger-hunt/completions - Fetch all scavenger hunt completions
export const getAllCompletions = asyncHandler(async (request: Request, response: Response) => {
  try {
    const completions = await getAllScavengerHuntCompletions();
    response.status(200).json(completions);
  } catch (error) {
    response.status(500).json({ message: 'Error fetching scavenger hunt completions', error });
  }
});

// GET /scavenger-hunt/completions/count - Fetch total completion count for a particular user (requires authentication)
export const getCompletionCountByUser = asyncHandler(async (request: Request, response: Response) => {
  try {
    const userId = (request as AuthenticatedRequest).userId;
    const count = await getScavengerHuntCompletionCountByUser(userId);
    response.status(200).json({ count });
  } catch (error) {
    response.status(500).json({ message: 'Error fetching scavenger hunt completion count', error });
  }
});

// GET /scavenger-hunt/completions/active - Fetch scavenger hunt completion for a particular user for currently active scavenger hunt (requires authentication)
export const getActiveCompletionForUser = asyncHandler(async (request: Request, response: Response) => {
  try {
    const userId = (request as AuthenticatedRequest).userId;
    const completion = await getActiveScavengerHuntCompletionForUser(userId);
    if(completion === null) {
      response.status(200).json(null);
      return;
    }
    if (!completion) {
      response.status(404).json({ message: 'No active scavenger hunt completion found for this user' });
      return;
    }
    
    response.status(200).json(completion);
  } catch (error) {
    response.status(500).json({ message: 'Error fetching active scavenger hunt completion', error });
  }
});


// DELETE /scavenger-hunt/completions/:id - Delete a scavenger hunt completion by ID (development route)
export const deleteScavengerHuntCompletion = asyncHandler(async (request: Request, response: Response) => {
  try {
    const { id } = request.params;
    
    // Validate that the ID is a valid MongoDB ObjectId
    const idString = Array.isArray(id) ? id[0] : id;
    if (!Types.ObjectId.isValid(idString)) {
      response.status(400).json({ message: 'Invalid completion ID format' });
      return;
    }
    
    // Find and delete the completion
    const deletedCompletion = await scavengerHuntCompletionModel.findByIdAndDelete(id);
    
    if (!deletedCompletion) {
      response.status(404).json({ message: 'Scavenger hunt completion not found' });
      return;
    }
    
    response.status(200).json({ 
      message: 'Scavenger hunt completion deleted successfully',
      deletedId: deletedCompletion._id
    });
  } catch (error) {
    response.status(500).json({ message: 'Error deleting scavenger hunt completion', error });
  }
});
