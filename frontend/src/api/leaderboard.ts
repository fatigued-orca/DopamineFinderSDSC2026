import { request } from "./client";
import type { FriendsLeaderboardView, LeaderboardCohortView } from "../types/leaderboard";

export function getCohortLeaderboard(): Promise<LeaderboardCohortView> {
  return request<LeaderboardCohortView>("/api/leaderboard/cohort");
}

export function getFriendsLeaderboard(): Promise<FriendsLeaderboardView> {
  return request<FriendsLeaderboardView>("/api/leaderboard/friends");
}
