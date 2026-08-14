// XP is awarded from many independent features (games, purchases, gifts,
// package-received bonuses, leaderboard placement, ...), some of which
// aren't merged yet. `XpSource` tags every award so call sites stay
// self-documenting - add new sources here as those features land instead of
// hardcoding string literals at each call site.
export type XpSource =
  | 'scavenger_hunt'
  | 'daily_card_flip'
  | 'product_purchase'
  | 'gift_purchase'
  | 'gift_bonus'
  | 'package_received_bonus'
  | 'leaderboard_placement'
  | 'manual';

export interface LevelProgress {
  level: number;
  experience: number;
  currentLevelXp: number;
  xpToNextLevel: number;
  xpRemainingToNextLevel: number;
  totalXpForCurrentLevel: number;
  totalXpForNextLevel: number;
}
