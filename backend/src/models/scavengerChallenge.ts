import mongoose, { Schema } from 'mongoose';

export interface ScavengerChallenge{
  _id: mongoose.Types.ObjectId;
  date: Date;
  productId: mongoose.Types.ObjectId;
  rewardXP: number;
  createdAt: Date;
}

const ScavengerChallengeSchema: Schema = new Schema({
  date: {
    type: Date,
    required: true
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  rewardXP: {
    type: Number,
    required: true,
    default: 150
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model<ScavengerChallenge>('ScavengerChallenge', ScavengerChallengeSchema);