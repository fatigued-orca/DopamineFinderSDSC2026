import { Types } from 'mongoose';
import { CardFlipGameModel } from '../models/cardFlipGame';
import { CardFlipGameCompletionModel } from '../models/cardFlipGameCompletion';
import { HttpError } from '../utils/httpError';
import { addCurrency } from './userCurrencyService';

const DEFAULT_REWARD_DOPUM = 500;

function getRewardDopum(): number {
  const configured = Number(process.env.DAILY_CARD_FLIP_DOPUM_REWARD);
  return Number.isFinite(configured) && configured >= 0
    ? Math.round(configured * 100) / 100
    : DEFAULT_REWARD_DOPUM;
}

export async function createCardFlipGame(expiresAt: Date) {
  await Promise.all([
    CardFlipGameModel.deleteMany({}),
    CardFlipGameCompletionModel.deleteMany({}),
  ]);

  return CardFlipGameModel.create({
    jackpotIndex: Math.floor(Math.random() * 3),
    rewardDopum: getRewardDopum(),
    expiresAt,
  });
}

async function getActiveGame() {
  const game = await CardFlipGameModel.findOne({ expiresAt: { $gt: new Date() } })
    .sort({ createdAt: -1 })
    .exec();
  if (!game) throw new HttpError(404, 'No active Daily Card Flip game.');
  return game;
}

function completionView(game: Awaited<ReturnType<typeof getActiveGame>>, completion: {
  selectedIndex: number;
  won: boolean;
  rewardDopum: number;
}) {
  return {
    gameId: game.id,
    expiresAt: game.expiresAt,
    rewardDopum: game.rewardDopum,
    completed: true,
    selectedIndex: completion.selectedIndex,
    jackpotIndex: game.jackpotIndex,
    won: completion.won,
    awardedDopum: completion.rewardDopum,
  };
}

export async function getCardFlipStatus(userId: string) {
  const game = await getActiveGame();
  const completion = await CardFlipGameCompletionModel.findOne({
    userId: new Types.ObjectId(userId),
    gameId: game._id,
  }).exec();

  if (completion) return completionView(game, completion);

  return {
    gameId: game.id,
    expiresAt: game.expiresAt,
    rewardDopum: game.rewardDopum,
    completed: false,
    selectedIndex: null,
    jackpotIndex: null,
    won: null,
    awardedDopum: 0,
  };
}

export async function playCardFlip(userId: string, selectedIndex: number) {
  if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex > 2) {
    throw new HttpError(400, 'selectedIndex must be 0, 1, or 2.');
  }

  const game = await getActiveGame();
  const userObjectId = new Types.ObjectId(userId);
  const existing = await CardFlipGameCompletionModel.findOne({ userId: userObjectId, gameId: game._id }).exec();
  if (existing) return { ...completionView(game, existing), alreadyCompleted: true };

  const won = selectedIndex === game.jackpotIndex;
  let completion;

  try {
    completion = await CardFlipGameCompletionModel.create({
      userId: userObjectId,
      gameId: game._id,
      selectedIndex,
      won,
      rewardDopum: won ? game.rewardDopum : 0,
    });
  } catch (error: unknown) {
    if ((error as { code?: number }).code === 11000) {
      const concurrent = await CardFlipGameCompletionModel.findOne({ userId: userObjectId, gameId: game._id }).exec();
      if (concurrent) return { ...completionView(game, concurrent), alreadyCompleted: true };
    }
    throw error;
  }

  let currencyBalance: number | undefined;
  if (won) {
    try {
      currencyBalance = await addCurrency(userId, game.rewardDopum);
    } catch (error) {
      await completion.deleteOne();
      throw error;
    }
  }

  return { ...completionView(game, completion), alreadyCompleted: false, currencyBalance };
}
