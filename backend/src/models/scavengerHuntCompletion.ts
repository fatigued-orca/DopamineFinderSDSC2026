import mongoose, { Schema } from 'mongoose';
import type { ScavengerChallenge } from './scavengerChallenge';

export interface scavengerHuntCompletion {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  scavengerChallengeId: mongoose.Types.ObjectId;
  completedAt: Date;
  createdAt: Date;
}

const scavengerHuntCompletionSchema: Schema = new Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  scavengerChallengeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ScavengerChallenge',
    required: true
  },
  completedAt: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Add indexes for better query performance
scavengerHuntCompletionSchema.index({ userId: 1, scavengerChallengeId: 1 }, { unique: true });
scavengerHuntCompletionSchema.index({ userId: 1 });
scavengerHuntCompletionSchema.index({ scavengerChallengeId: 1 });

export default mongoose.model<scavengerHuntCompletion>(
  'scavengerHuntCompletion',
  scavengerHuntCompletionSchema
);