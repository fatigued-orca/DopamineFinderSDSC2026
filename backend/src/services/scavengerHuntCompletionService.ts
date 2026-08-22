import scavengerHuntCompletionModel from '../models/scavengerHuntCompletion';
import ScavengerHuntModel from '../models/scavengerHunt';
import { addExperience } from './userCurrencyService';
import mongoose from 'mongoose';
import { Types } from 'mongoose';

// Fetch all scavenger hunt completions
export async function getAllScavengerHuntCompletions() {
  return await scavengerHuntCompletionModel.find({});
}

// Fetch the number of total scavenger hunt completions for a particular user
export async function getScavengerHuntCompletionCountByUser(userId: string) {
  const count = await scavengerHuntCompletionModel.countDocuments({ userId: new Types.ObjectId(userId) });
  return count;
}

// Fetch scavenger hunt completion for a particular user for currently active scavenger hunt
export async function getActiveScavengerHuntCompletionForUser(userId: string) {
  // Find the most recent scavenger hunt challenge
  const currentChallenge = await ScavengerHuntModel.findOne({}).sort({ date: -1 });
  
  if (!currentChallenge) {
    return null;
  }
  
  // Find if the user has completed this challenge
  const completion = await scavengerHuntCompletionModel.findOne({
    userId: new Types.ObjectId(userId),
    ScavengerHuntId: currentChallenge._id
  });
  
  if (!completion) {
    return null;
  }
  // Populate the completion with user and challenge details
  return await scavengerHuntCompletionModel.findById(completion._id)
}

export interface ScavengerHuntCompletionResult {
  recorded: boolean;
  leveledUp: boolean;
  newLevel: number | null;
}

// Record a scavenger hunt completion for a user. recorded: false if the
// completion already existed, or if something went wrong.
export async function recordScavengerHuntCompletion(
  userId: string,
  challengeId: string,
  expReward: number,
): Promise<ScavengerHuntCompletionResult> {
  try {
    // Check if user has already completed this challenge
    const existingCompletion = await scavengerHuntCompletionModel.findOne({
      userId: new Types.ObjectId(userId),
      ScavengerHuntId: new Types.ObjectId(challengeId)
    });

    if (existingCompletion) {
      // User has already completed this challenge, don't duplicate
      return { recorded: false, leveledUp: false, newLevel: null };
    }

    // Create new completion record
    await scavengerHuntCompletionModel.create({
      userId: new Types.ObjectId(userId),
      ScavengerHuntId: new Types.ObjectId(challengeId)
    });

    const xpAward = await addExperience(userId, expReward);

    return { recorded: true, leveledUp: xpAward.leveledUp, newLevel: xpAward.level };
  } catch (error) {
    console.error('Error recording scavenger hunt completion:', error);
    return { recorded: false, leveledUp: false, newLevel: null };
  }
}
