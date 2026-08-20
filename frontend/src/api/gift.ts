import { request } from "./client";
import type { CreateGiftInput, GiftActionView, GiftView } from "../types/gift";

export function createGift(input: CreateGiftInput): Promise<GiftActionView> {
  return request<GiftActionView>("/api/gifts", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function listReceivedGifts(): Promise<{ gifts: GiftView[] }> {
  return request<{ gifts: GiftView[] }>("/api/gifts/received");
}

export function listSentGifts(): Promise<{ gifts: GiftView[] }> {
  return request<{ gifts: GiftView[] }>("/api/gifts/sent");
}
