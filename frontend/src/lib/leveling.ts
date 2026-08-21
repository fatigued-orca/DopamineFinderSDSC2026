// Mirrors backend/src/services/userCurrencyService.ts#getLevelFromExperience —
// level is derived from XP rather than stored, so both sides must agree on
// the same curve.
export function getLevelFromExperience(experience: number): number {
  const safeExperience = Math.max(0, experience);
  return Math.floor((1 + Math.sqrt(1 + 0.08 * safeExperience)) / 2);
}

// Cumulative XP needed to *reach* `level` (i.e. the total XP at which a user
// is exactly `level` with zero progress into it). Level 1 starts at 0 XP.
// Mirrors the cumulativeLevelReward curve in userCurrencyService.ts.
function totalXpForLevel(level: number): number {
  return 50 * level * (level - 1);
}

export interface LevelProgress {
  level: number;
  experience: number;
  currentLevelXp: number;
  xpToNextLevel: number;
  xpRemainingToNextLevel: number;
  totalXpForCurrentLevel: number;
  totalXpForNextLevel: number;
}

export function getLevelProgress(experience: number): LevelProgress {
  const safeExperience = Math.max(0, experience);
  const level = getLevelFromExperience(safeExperience);
  const totalXpForCurrentLevel = totalXpForLevel(level);
  const totalXpForNextLevel = totalXpForLevel(level + 1);
  const xpToNextLevel = totalXpForNextLevel - totalXpForCurrentLevel;
  const currentLevelXp = safeExperience - totalXpForCurrentLevel;

  return {
    level,
    experience: safeExperience,
    currentLevelXp,
    xpToNextLevel,
    xpRemainingToNextLevel: xpToNextLevel - currentLevelXp,
    totalXpForCurrentLevel,
    totalXpForNextLevel,
  };
}
