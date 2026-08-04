import scavengerHuntCompletionModel from '../models/scavengerHuntCompletion';
import ScavengerChallengeModel from '../models/scavengerChallenge';
import { addExperience } from './userCurrencyService';
import mongoose from 'mongoose';
import { Types } from 'mongoose';

// Fetch all scavenger hunt completions
export async function getAllScavengerHuntCompletions() {
  return await scavengerHuntCompletionModel.find({})
    .populate('userId', 'username email')
    .populate('scavengerChallengeId', 'date productId rewardXP expiresAt');
}

// Fetch the number of total scavenger hunt completions for a particular user
export async function getScavengerHuntCompletionCountByUser(userId: string) {
  const count = await scavengerHuntCompletionModel.countDocuments({ userId: new Types.ObjectId(userId) });
  return count;
}

// Fetch scavenger hunt completion for a particular user for currently active scavenger hunt
export async function getActiveScavengerHuntCompletionForUser(userId: string) {
  // Find the most recent scavenger hunt challenge
  const currentChallenge = await ScavengerChallengeModel.findOne({}).sort({ date: -1 });
  
  if (!currentChallenge) {
    return null;
  }
  
  // Find if the user has completed this challenge
  const completion = await scavengerHuntCompletionModel.findOne({
    userId: new Types.ObjectId(userId),
    scavengerChallengeId: currentChallenge._id
  });
  
  if (!completion) {
    return null;
  }
  
  // Populate the completion with user and challenge details
  return await scavengerHuntCompletionModel.findById(completion._id)
    .populate('userId', 'username email')
    .populate('scavengerChallengeId', 'date productId rewardXP expiresAt');
}

// Record a scavenger hunt completion for a user. false if completion exists already
export async function recordScavengerHuntCompletion(userId: string, challengeId: string, expReward: number) {
  try {
    // Check if user has already completed this challenge
    const existingCompletion = await scavengerHuntCompletionModel.findOne({
      userId: new Types.ObjectId(userId),
      scavengerChallengeId: new Types.ObjectId(challengeId)
    });

    if (existingCompletion) {
      // User has already completed this challenge, don't duplicate
      return false;
    }

    // Create new completion record
    await scavengerHuntCompletionModel.create({
      userId: new Types.ObjectId(userId),
      scavengerChallengeId: new Types.ObjectId(challengeId)
    });

    await addExperience(userId, expReward); // Add 100 XP to the user for completing the scavenger hunt challenge

    //true return means the completion is not a duplicate and was successfully recorded
    return true;
  } catch (error) {
    console.error('Error recording scavenger hunt completion:', error);
    return false;
  }
}
