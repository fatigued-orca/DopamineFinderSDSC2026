import type { AvatarConfig } from "./avatar";

export type LeagueTier = "Bronze" | "Silver" | "Gold" | "Platinum" | "Emerald";

export type LeaderboardZone = "promotion" | "safe" | "demotion";

export interface LeaderboardEntryView {
  userId: string;
  name: string | null;
  avatar: AvatarConfig;
  weeklyXP: number;
  level: number;
  rank: number;
  zone: LeaderboardZone;
  isCurrentUser: boolean;
}

export interface LeaderboardCohortView {
  tier: LeagueTier;
  expireDate: Date;
  entries: LeaderboardEntryView[];
}

// The Friends leaderboard is a lifetime comparison (total experience), so it
// has no weeklyXP, tier, or promotion/demotion zone.
export interface FriendsLeaderboardEntryView {
  userId: string;
  name: string | null;
  avatar: AvatarConfig;
  experience: number;
  level: number;
  rank: number;
  isCurrentUser: boolean;
}

export interface FriendsLeaderboardView {
  entries: FriendsLeaderboardEntryView[];
}
