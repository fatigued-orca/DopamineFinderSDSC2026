import { request } from "./client";

export interface LevelProgress {
  level: number;
  experience: number;
  currentLevelXp: number;
  xpToNextLevel: number;
  xpRemainingToNextLevel: number;
  totalXpForCurrentLevel: number;
  totalXpForNextLevel: number;
}

// GET /api/user/level — the authenticated user's level and progress toward the next level.
export function getLevelProgress(): Promise<LevelProgress> {
  return request<LevelProgress>("/api/user/level");
}
