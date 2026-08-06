import mongoose, { Schema } from 'mongoose';

export interface scavengerHuntCompletion {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  ScavengerHuntId: mongoose.Types.ObjectId;
  completedAt: Date;
  createdAt: Date;
}

const scavengerHuntCompletionSchema: Schema = new Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  ScavengerHuntId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ScavengerHunt',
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
scavengerHuntCompletionSchema.index({ userId: 1, ScavengerHuntId: 1 }, { unique: true });
scavengerHuntCompletionSchema.index({ userId: 1 });
scavengerHuntCompletionSchema.index({ ScavengerHuntId: 1 });

export default mongoose.model<scavengerHuntCompletion>(
  'scavengerHuntCompletionModel',
  scavengerHuntCompletionSchema
);