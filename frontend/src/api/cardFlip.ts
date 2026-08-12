import { request } from './client';

export interface CardFlipStatus {
  gameId: string;
  expiresAt: string;
  rewardDopum: number;
  completed: boolean;
  selectedIndex: number | null;
  jackpotIndex: number | null;
  won: boolean | null;
  awardedDopum: number;
  alreadyCompleted?: boolean;
  currencyBalance?: number;
}

export function getCardFlipStatus(): Promise<CardFlipStatus> {
  return request<CardFlipStatus>('/api/card-flip/status');
}

export function playCardFlip(selectedIndex: number): Promise<CardFlipStatus> {
  return request<CardFlipStatus>('/api/card-flip/play', {
    method: 'POST',
    body: JSON.stringify({ selectedIndex }),
  });
}
