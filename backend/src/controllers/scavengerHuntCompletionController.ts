import type { Request, Response } from 'express';
import {
  getAllScavengerHuntCompletions,
  getScavengerHuntCompletionCountByUser,
  getActiveScavengerHuntCompletionForUser,
  recordScavengerHuntCompletion
} from '../services/scavengerHuntCompletionService';
import { addCurrency } from '../services/userCurrencyService';
import ScavengerChallengeModel from '../models/scavengerChallenge';
import scavengerHuntCompletionModel from '../models/scavengerHuntCompletion';
import { asyncHandler } from '../utils/asyncHandler';
import type { AuthenticatedRequest } from '../middleware/requireAuth';
import { Types } from 'mongoose';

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

