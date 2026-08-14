import { Schema, model, Types, type HydratedDocument } from 'mongoose';

export interface CardFlipGameCompletion {
  userId: Types.ObjectId;
  gameId: Types.ObjectId;
  selectedIndex: number;
  won: boolean;
  rewardDopum: number;
  completedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type CardFlipGameCompletionDocument = HydratedDocument<CardFlipGameCompletion>;

const cardFlipGameCompletionSchema = new Schema<CardFlipGameCompletion>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    gameId: { type: Schema.Types.ObjectId, ref: 'CardFlipGame', required: true },
    selectedIndex: { type: Number, required: true, min: 0, max: 2 },
    won: { type: Boolean, required: true },
    rewardDopum: { type: Number, required: true, min: 0, default: 0 },
    completedAt: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true },
);

cardFlipGameCompletionSchema.index({ userId: 1, gameId: 1 }, { unique: true });
cardFlipGameCompletionSchema.index({ gameId: 1 });

export const CardFlipGameCompletionModel = model<CardFlipGameCompletion>(
  'CardFlipGameCompletion',
  cardFlipGameCompletionSchema,
);
