export type LeagueTier = "Bronze" | "Silver" | "Gold" | "Platinum" | "Emerald";

export type LeaderboardZone = "promotion" | "safe" | "demotion";

export interface LeaderboardEntryView {
  userId: string;
  name: string | null;
  weeklyXP: number;
  rank: number;
  zone: LeaderboardZone;
  isCurrentUser: boolean;
}

export interface LeaderboardCohortView {
  tier: LeagueTier;
  weekIdentifier: string;
  entries: LeaderboardEntryView[];
}

// Lifetime comparison against friends, ranked by total experience — no
// tier, weeklyXP, or promotion/demotion zone.
export interface FriendsLeaderboardEntryView {
  userId: string;
  name: string | null;
  experience: number;
  rank: number;
  isCurrentUser: boolean;
}

export interface FriendsLeaderboardView {
  entries: FriendsLeaderboardEntryView[];
}
