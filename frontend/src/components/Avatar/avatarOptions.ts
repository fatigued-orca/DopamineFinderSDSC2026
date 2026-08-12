import baseBlue from "../../assets/avatar/base/base-blue.png";
import basePink from "../../assets/avatar/base/base-pink.png";

import jeans from "../../assets/avatar/bottom/jeans.png";
import pantsBlack from "../../assets/avatar/bottom/pants-black.png";
import skirt from "../../assets/avatar/bottom/skirt.png";

import happyFace from "../../assets/avatar/face/happy.png";
import derpFace from "../../assets/avatar/face/derp.png";
import sadFace from "../../assets/avatar/face/sad.png";
import shoutFace from "../../assets/avatar/face/shout.png";
import smileFace from "../../assets/avatar/face/smile.png";
import worryFace from "../../assets/avatar/face/worry.png";


import backHairOne from "../../assets/avatar/hair-back/back-hair-1.png";
import backHairTwo from "../../assets/avatar/hair-back/back-hair-2.png";
import frontHairOne from "../../assets/avatar/hair-front/front-hair-1.png";

import creditCard from "../../assets/avatar/item/credit-card.png";
import dollarBill from "../../assets/avatar/item/dollar-bill.png";

import dpmnShirt from "../../assets/avatar/top/DPMN-shirt.png";
import suit from "../../assets/avatar/top/suit.png";

import type { AvatarOption, HairOption, SkinOption } from "../../types/avatar";

export const skinOptions: SkinOption[] = [
    {
        id: "base-pink",
        label: "Pink",
        image: basePink,
        color: "#d5a1f7"
    },
    {
        id: "base-blue",
        label: "Blue",
        image: baseBlue,
        color: "#9dd9ff"
    }
];

export const hairOptions: HairOption[] = [
    {
        id: "hair-1",
        label: "Hair 1",
        backImage: backHairOne,
        frontImage: frontHairOne
    },
    {
        id: "hair-2",
        label: "Hair 2",
        backImage: backHairTwo,
        frontImage: frontHairOne
    }
];

export const faceOptions: AvatarOption[] = [
    {
        id: "happy",
        label: "Happy",
        image: happyFace
    },
    {
        id: "derp",
        label: "Derp",
        image: derpFace
    },
    {
        id: "sad",
        label: "Sad",
        image: sadFace
    },
    {
        id: "shout",
        label: "Shout",
        image: shoutFace
    },
    {
        id: "smile",
        label: "Smile",
        image: smileFace
    },
    {
        id: "worry",
        label: "Worried",
        image: worryFace
    }
];

export const bottomOptions: AvatarOption[] = [
    {
        id: "jeans",
        label: "Jeans",
        image: jeans
    },
    {
        id: "skirt",
        label: "Skirt",
        image: skirt
    },
    {
        id: "pants-black",
        label: "Black Pants",
        image: pantsBlack
    }
];

export const topOptions: AvatarOption[] = [
    {
        id: "dpmn-shirt",
        label: "DPMN Shirt",
        image: dpmnShirt
    },
    {
        id: "suit",
        label: "Suit",
        image: suit
    }
];

export const itemOptions: AvatarOption[] = [
    {
        id: "credit-card",
        label: "Credit Card",
        image: creditCard
    },
    {
        id: "dollar-bill",
        label: "Dollar Bill",
        image: dollarBill
    },
];