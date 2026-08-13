import type { AvatarConfig } from "../types/avatar";

export const DEFAULT_AVATAR: AvatarConfig = {
    skinId: "base-blue",
    hairId: "hair-1",
    faceId: "happy",
    bottomId: "pants-black",
    topId: "dpmn-shirt",
    itemId: "credit-card"
};

export const VALID_SKIN_IDS = [
    "base-pink",
    "base-blue"
] as const;

export const VALID_HAIR_IDS = [
    "hair-1",
    "hair-2"
] as const;

export const VALID_FACE_IDS = [
    "happy",
    "derp",
    "sad",
    "shout",
    "smile",
    "worry"
] as const;

export const VALID_BOTTOM_IDS = [
  "pants-black",
  "pants-grey",
  "jeans",
  "shorts",
  "skirt",
  "striped-pj-pants",
] as const;

export const VALID_TOP_IDS = [
  "dpmn-hoodie",
  "dpmn-shirt",
  "shirt-black",
  "striped-pj-top",
  "suit",
] as const;

export const VALID_ITEM_IDS = [
  "credit-card",
  "dollar-bill",
] as const;