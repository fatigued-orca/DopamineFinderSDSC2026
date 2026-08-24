import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { connectMongoose, disconnectMongoose } from '../testUtils';
import { UserModel } from '../../models/user';
import {
  addCurrency,
  addExperience,
  applyDopumMultiplier,
  getDopumMultiplier,
  getUserCurrency,
  getUserExperience,
} from '../userCurrencyService';

describe('User Currency Service', () => {
  beforeEach(async () => {
    await connectMongoose();
  });

  afterEach(async () => {
    await disconnectMongoose();
  });

  it('should add currency to user', async () => {
    // Create a test user
    const user = await UserModel.create({
      email: 'test@example.com',
      passwordHash: 'hashedPassword',
      name: 'Test User'
    });

    // Add currency
    const newBalance = await addCurrency(user.id, 100);
    
    expect(newBalance).toBe(100);
    
    // Verify the user has the updated balance
    const updatedUser = await UserModel.findById(user.id);
    expect(updatedUser?.currencyBalance).toBe(100);
  });

  it('should not allow negative currency amounts', async () => {
    // Create a test user with initial balance
    const user = await UserModel.create({
      email: 'test2@example.com',
      passwordHash: 'hashedPassword2',
      name: 'Test User 2',
      currencyBalance: 100
    });

    // addCurrency only ever grants; spending currency isn't wired up yet
    // (no purchase flow calls it with a negative amount), so negative
    // amounts are rejected rather than silently debited.
    await expect(addCurrency(user.id, -50)).rejects.toThrow('Currency reward must be a non-negative number.');

    const updatedUser = await UserModel.findById(user.id);
    expect(updatedUser?.currencyBalance).toBe(100);
  });

  it('should add experience to user', async () => {
    // Create a test user
    const user = await UserModel.create({
      email: 'test3@example.com',
      passwordHash: 'hashedPassword3',
      name: 'Test User 3'
    });

    // Add experience
    const result = await addExperience(user.id, 50);

    expect(result.experience).toBe(50);
    expect(result.level).toBe(1);
    expect(result.leveledUp).toBe(false);
    expect(result.levelsGained).toBe(0);

    // Verify the user has the updated experience
    const updatedUser = await UserModel.findById(user.id);
    expect(updatedUser?.experience).toBe(50);
  });

  it('should detect a level-up and grant a Dopum reward when one is crossed', async () => {
    // Create a test user
    const user = await UserModel.create({
      email: 'test3b@example.com',
      passwordHash: 'hashedPassword3b',
      name: 'Test User 3b'
    });

    // Level 1 -> 2 costs 100 XP, worth 100 Dopum
    const result = await addExperience(user.id, 100);

    expect(result.experience).toBe(100);
    expect(result.level).toBe(2);
    expect(result.leveledUp).toBe(true);
    expect(result.levelsGained).toBe(1);

    const updatedUser = await UserModel.findById(user.id);
    expect(updatedUser?.currencyBalance).toBe(100);
  });

  it('should not allow negative experience values', async () => {
    // Create a test user
    const user = await UserModel.create({
      email: 'test4@example.com',
      passwordHash: 'hashedPassword4',
      name: 'Test User 4'
    });

    // Try to add negative experience (should throw error)
    await expect(addExperience(user.id, -10)).rejects.toThrow('Experience amount cannot be negative.');
  });

  it('should get user currency balance', async () => {
    // Create a test user with initial balance
    const user = await UserModel.create({
      email: 'test5@example.com',
      passwordHash: 'hashedPassword5',
      name: 'Test User 5',
      currencyBalance: 200
    });

    // Get currency balance
    const balance = await getUserCurrency(user.id);
    
    expect(balance).toBe(200);
  });

  it('should get user experience', async () => {
    // Create a test user with initial experience
    const user = await UserModel.create({
      email: 'test6@example.com',
      passwordHash: 'hashedPassword6',
      name: 'Test User 6',
      experience: 150
    });

    // Get experience
    const experience = await getUserExperience(user.id);
    
    expect(experience).toBe(150);
  });
});

describe('Dopum level multiplier', () => {
  it('is 1x at level 1', () => {
    expect(getDopumMultiplier(1)).toBe(1);
  });

  it('increases with level', () => {
    // Default curve is 1 + 0.15 * sqrt(level - 1).
    expect(getDopumMultiplier(10)).toBeCloseTo(1.45);
  });

  it('never drops below 1x for invalid or sub-1 levels', () => {
    expect(getDopumMultiplier(0)).toBe(1);
    expect(getDopumMultiplier(NaN)).toBe(1);
  });

  it('scales a base reward and rounds to the nearest cent', () => {
    expect(applyDopumMultiplier(500, 1)).toBe(500);
    expect(applyDopumMultiplier(500, 10)).toBe(725);
  });

  it('grows with diminishing returns instead of a flat rate per level', () => {
    // sqrt-based curve: going from level 10 to 100 (10x the level) grows the
    // bonus by less than 10x, unlike the old flat linear curve.
    const bonusAt10 = getDopumMultiplier(10) - 1;
    const bonusAt100 = getDopumMultiplier(100) - 1;
    expect(bonusAt100 / bonusAt10).toBeLessThan(10);

    // Concretely: level 100 lands around 2.49x, not the ~5.95x the old
    // flat 5%/level curve would have produced.
    expect(getDopumMultiplier(100)).toBeCloseTo(2.49, 1);
  });
});