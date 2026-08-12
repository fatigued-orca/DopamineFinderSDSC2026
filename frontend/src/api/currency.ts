import { request } from "./client";

export interface CurrencyBalance {
  currencyBalance: number;
}

// GET /api/user/currency — the authenticated user's spendable currency balance.
export function getCurrencyBalance(): Promise<CurrencyBalance> {
  return request<CurrencyBalance>("/api/user/currency");
}
