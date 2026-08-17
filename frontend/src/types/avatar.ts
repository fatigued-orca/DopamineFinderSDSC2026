export type AvatarConfig = {
    skinId: string;
    hairId: string | null;
    faceId: string;
    bottomId: string;
    topId: string;
    itemId: string | null;
};

export type AvatarCategory = | "hair" | "face" | "top" | "bottom" | "item";

export type AvatarOption = {
    id: string;
    label: string;
    image: string;
};

export type HairOption = {
    id: string;
    label: string;
    backImage: string;
    frontImage: string | null;
};

export type SkinOption = {
    id: string;
    label: string;
    image: string;
    color: string;
};