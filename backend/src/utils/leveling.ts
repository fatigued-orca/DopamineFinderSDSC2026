// Pure leveling math with no dependencies on other services, so both
// userCurrencyService (which owns XP/Dopum writes) and leaderboardService
// (which reads level for display) can import it without a circular
// dependency between the two.

// Reaching level n requires 100 + 200 + ... + 100 * (n - 1) total XP.
export function getLevelFromExperience(experience: number): number {
  const safeExperience = Math.max(0, experience);
  return Math.floor((1 + Math.sqrt(1 + 0.08 * safeExperience)) / 2);
}
