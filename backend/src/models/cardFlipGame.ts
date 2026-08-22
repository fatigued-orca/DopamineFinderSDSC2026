import { Schema, model, type HydratedDocument } from 'mongoose';

export interface CardFlipGame {
  jackpotSeed: string;
  rewardDopum: number;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type CardFlipGameDocument = HydratedDocument<CardFlipGame>;

const cardFlipGameSchema = new Schema<CardFlipGame>(
  {
    jackpotSeed: { type: String, required: true },
    rewardDopum: { type: Number, required: true, min: 0 },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

cardFlipGameSchema.index({ createdAt: -1 });

export const CardFlipGameModel = model<CardFlipGame>('CardFlipGame', cardFlipGameSchema);
