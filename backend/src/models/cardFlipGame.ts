import { Schema, model, type HydratedDocument } from 'mongoose';

export interface CardFlipGame {
  jackpotIndex: number;
  rewardDopum: number;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type CardFlipGameDocument = HydratedDocument<CardFlipGame>;

const cardFlipGameSchema = new Schema<CardFlipGame>(
  {
    jackpotIndex: { type: Number, required: true, min: 0, max: 2 },
    rewardDopum: { type: Number, required: true, min: 0 },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

cardFlipGameSchema.index({ createdAt: -1 });

export const CardFlipGameModel = model<CardFlipGame>('CardFlipGame', cardFlipGameSchema);
