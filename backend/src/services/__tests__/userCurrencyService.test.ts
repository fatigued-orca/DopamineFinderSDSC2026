import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { connectMongoose, disconnectMongoose } from '../testUtils';
import { UserModel } from '../../models/user';
import { addCurrency, addExperience, getUserCurrency, getUserExperience } from '../userCurrencyService';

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

  it('should add experience to user and report level progress', async () => {
    // Create a test user
    const user = await UserModel.create({
      email: 'test3@example.com',
      passwordHash: 'hashedPassword3',
      name: 'Test User 3'
    });

    // Add experience
    const result = await addExperience(user.id, 50);

    expect(result.levelProgress.experience).toBe(50);
    expect(result.levelProgress.level).toBe(1);
    expect(result.leveledUp).toBe(false);

    // Verify the user has the updated experience
    const updatedUser = await UserModel.findById(user.id);
    expect(updatedUser?.experience).toBe(50);
  });

  it('should detect a level-up when enough experience is added', async () => {
    // Create a test user
    const user = await UserModel.create({
      email: 'test3b@example.com',
      passwordHash: 'hashedPassword3b',
      name: 'Test User 3b'
    });

    // Level 1 -> 2 costs 100 XP
    const result = await addExperience(user.id, 100);

    expect(result.previousLevel).toBe(1);
    expect(result.levelProgress.level).toBe(2);
    expect(result.leveledUp).toBe(true);
    expect(result.levelsGained).toBe(1);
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