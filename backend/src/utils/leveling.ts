import type { LevelProgress } from '../types/leveling';

// Leveling curve: going from level n to n+1 costs 100*n XP, so it gets
// steeper every level (1->2 costs 100, 2->3 costs 200, 3->4 costs 300, ...).
export function xpRequiredForLevel(level: number): number {
  return 100 * level;
}

// Cumulative XP needed to *reach* `level` (i.e. the total XP at which a user
// is exactly `level` with zero progress into it). Level 1 starts at 0 XP.
// sum_{n=1}^{level-1} 100*n = 100 * (level-1)*level/2 = 50*level*(level-1).
export function totalXpForLevel(level: number): number {
  return 50 * level * (level - 1);
}

export function getLevelForExperience(experience: number): number {
  const safeXp = Number.isFinite(experience) && experience > 0 ? experience : 0;

  // Closed-form estimate from solving 50*L*(L-1) <= xp for L, then nudged to
  // the exact boundary to correct for floating-point drift.
  let level = Math.max(1, Math.floor((1 + Math.sqrt(1 + safeXp / 12.5)) / 2));
  while (totalXpForLevel(level + 1) <= safeXp) level += 1;
  while (level > 1 && totalXpForLevel(level) > safeXp) level -= 1;
  return level;
}

export function getLevelProgress(experience: number): LevelProgress {
  const safeXp = Number.isFinite(experience) && experience > 0 ? experience : 0;
  const level = getLevelForExperience(safeXp);
  const totalXpForCurrentLevel = totalXpForLevel(level);
  const totalXpForNextLevel = totalXpForLevel(level + 1);
  const xpToNextLevel = totalXpForNextLevel - totalXpForCurrentLevel;
  const currentLevelXp = safeXp - totalXpForCurrentLevel;

  return {
    level,
    experience: safeXp,
    currentLevelXp,
    xpToNextLevel,
    xpRemainingToNextLevel: xpToNextLevel - currentLevelXp,
    totalXpForCurrentLevel,
    totalXpForNextLevel,
  };
}
