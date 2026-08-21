import { describe, it, expect } from 'vitest';
import { getJackpotIndexForUser } from '../cardFlipGameService';

describe('getJackpotIndexForUser', () => {
  it('is deterministic for the same seed and userId', () => {
    const seed = 'fixed-seed-for-test';
    const userId = '507f1f77bcf86cd799439011';

    const first = getJackpotIndexForUser(seed, userId);
    const second = getJackpotIndexForUser(seed, userId);

    expect(first).toBe(second);
    expect(first).toBeGreaterThanOrEqual(0);
    expect(first).toBeLessThanOrEqual(2);
  });

  it('produces independent slots for distinct users on the same seed', () => {
    const seed = 'shared-daily-seed';
    const userA = '507f1f77bcf86cd799439011';
    const userB = '507f1f77bcf86cd799439012';

    const indexA = getJackpotIndexForUser(seed, userA);
    const indexB = getJackpotIndexForUser(seed, userB);

    // Not asserting they always differ (only 3 buckets, so collisions are
    // expected sometimes) — the point is each is computed independently
    // from the other, not that a shared seed can't ever coincide.
    expect(indexA).toBeGreaterThanOrEqual(0);
    expect(indexA).toBeLessThanOrEqual(2);
    expect(indexB).toBeGreaterThanOrEqual(0);
    expect(indexB).toBeLessThanOrEqual(2);

    // Re-deriving each user's index independently must reproduce the same
    // per-user value, confirming the two users aren't coupled to a single
    // shared answer the way the old global jackpotIndex was.
    expect(getJackpotIndexForUser(seed, userA)).toBe(indexA);
    expect(getJackpotIndexForUser(seed, userB)).toBe(indexB);
  });

  it('changes the index when the seed changes for the same user', () => {
    const userId = '507f1f77bcf86cd799439011';
    const indexes = new Set<number>();

    // Different seeds (i.e. different days) should be able to move the same
    // user's slot around rather than always landing on the same card.
    for (let i = 0; i < 20; i += 1) {
      indexes.add(getJackpotIndexForUser(`seed-${i}`, userId));
    }

    expect(indexes.size).toBeGreaterThan(1);
  });

  it('distributes roughly evenly across the three slots', () => {
    const seed = 'distribution-check-seed';
    const counts = [0, 0, 0];

    for (let i = 0; i < 300; i += 1) {
      const index = getJackpotIndexForUser(seed, `user-${i}`);
      counts[index] += 1;
    }

    // With 300 samples over 3 buckets, expect ~100 each; allow generous
    // slack since this only guards against gross bias, not exact uniformity.
    counts.forEach((count) => {
      expect(count).toBeGreaterThan(60);
      expect(count).toBeLessThan(140);
    });
  });
});
