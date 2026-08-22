import baseBlue from "../../assets/avatar/base/base-blue.png";
import baseGold from "../../assets/avatar/base/base-gold.png";
import baseLime from "../../assets/avatar/base/base-lime.png";
import baseOrange from "../../assets/avatar/base/base-orange.png";
import basePink from "../../assets/avatar/base/base-pink.png";
import baseViolet from "../../assets/avatar/base/base-violet.png";

import jeansBlue from "../../assets/avatar/bottom/jeans-blue.png";
import jeansGrey from "../../assets/avatar/bottom/jeans-grey.png";
import pantsBlack from "../../assets/avatar/bottom/pants-black.png";
import pantsGrey from "../../assets/avatar/bottom/pants-grey.png";
import shorts from "../../assets/avatar/bottom/shorts.png";
import skirt from "../../assets/avatar/bottom/skirt.png";
import stripedPJPants from "../../assets/avatar/bottom/striped-pj-pant.png";

import happyFace from "../../assets/avatar/face/happy.png";
import derpFace from "../../assets/avatar/face/derp.png";
import sadFace from "../../assets/avatar/face/sad.png";
import shoutFace from "../../assets/avatar/face/shout.png";
import smileFace from "../../assets/avatar/face/smile.png";
import worryFace from "../../assets/avatar/face/worry.png";

import backHairOne from "../../assets/avatar/hair-back/back-hair-1.png";
import backHairTwo from "../../assets/avatar/hair-back/back-hair-2.png";
import backHairThree from "../../assets/avatar/hair-back/back-hair-3.png";
import backHairFour from "../../assets/avatar/hair-back/back-hair-4.png";
import backHairEmpty from "../../assets/avatar/hair-back/back-hair-empty.png";
import frontHairOne from "../../assets/avatar/hair-front/front-hair-1.png";
import frontHairTwo from "../../assets/avatar/hair-front/front-hair-2.png";
import frontHairThree from "../../assets/avatar/hair-front/front-hair-3.png";

import creditCard from "../../assets/avatar/item/credit-card.png";
import dollarBill from "../../assets/avatar/item/dollar-bill.png";

import bomberBrown from "../../assets/avatar/top/bomber-brown.png";
import dpmnHoodie from "../../assets/avatar/top/DPMN-hoodie.png";
import dpmnShirt from "../../assets/avatar/top/DPMN-shirt.png";
import dpmnVarsity from "../../assets/avatar/top/DPMN-varsity-jacket.png";
import shirtBlack from "../../assets/avatar/top/shirt-black.png";
import stripedPJTop from "../../assets/avatar/top/striped-pj-top.png";
import suit from "../../assets/avatar/top/suit.png";
import tanktopRibbed from "../../assets/avatar/top/tanktop-ribbed.png";
import tanktopSpag from "../../assets/avatar/top/tanktop-spaghetti.png";

import type { AvatarOption, HairOption, SkinOption } from "../../types/avatar";

export const skinOptions: SkinOption[] = [
    {
        id: "base-blue",
        label: "Blue",
        image: baseBlue,
        color: "#9dd9ff"
    },
    {
        id: "base-gold",
        label: "Gold",
        image: baseGold,
        color: "#f7f1a1"
    },
    {
        id: "base-lime",
        label: "Lime",
        image: baseLime,
        color: "#d8f7a1"
    },
    {
        id: "base-orange",
        label: "Orange",
        image: baseOrange,
        color: "#f7c8a1"
    },
    {
        id: "base-pink",
        label: "Pink",
        image: basePink,
        color: "#f7a1da"
    },
    {
        id: "base-violet",
        label: "Violet",
        image: baseViolet,
        color: "#d5a1f7"
    },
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
    },
    {
        id: "hair-3",
        label: "Hair 3",
        backImage: backHairEmpty,
        frontImage: frontHairTwo
    },
    {
        id: "hair-4",
        label: "Hair 4",
        backImage: backHairThree,
        frontImage: frontHairThree
    },
    {
        id: "hair-5",
        label: "Hair 5",
        backImage: backHairFour,
        frontImage: null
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
        id: "pants-black",
        label: "Black Pants",
        image: pantsBlack
    },
    {
        id: "pants-grey",
        label: "Grey Pants",
        image: pantsGrey
    },
    {
        id: "jeans-blue",
        label: "Blue Jeans",
        image: jeansBlue
    },
    {
        id: "jeans-grey",
        label: "Grey Jeans",
        image: jeansGrey
    },
    {
        id: "shorts",
        label: "Denim Shorts",
        image: shorts
    },
    {
        id: "skirt",
        label: "Skirt",
        image: skirt
    },
    {
        id: "striped-pj-pants",
        label: "Blue PJ Pants",
        image: stripedPJPants
    }
];

export const topOptions: AvatarOption[] = [
    {
        id: "bomber-brown",
        label: "Brown Bomber Jacket",
        image: bomberBrown
    },
    {
        id: "dpmn-hoodie",
        label: "DPMN Hoodie",
        image: dpmnHoodie
    },
    {
        id: "dpmn-shirt",
        label: "DPMN Shirt",
        image: dpmnShirt
    },
    {
        id: "dpmn-varsity",
        label: "DPMN Varsity Jacket",
        image: dpmnVarsity
    },
    {
        id: "shirt-black",
        label: "Black Shirt",
        image: shirtBlack
    },
    {
        id: "striped-pj-top",
        label: "Blue PJ Top",
        image: stripedPJTop
    },
    {
        id: "suit",
        label: "Suit",
        image: suit
    },
    {
        id: "tanktop-ribbed",
        label: "Ribbed Tank Top",
        image: tanktopRibbed
    },
    {
        id: "tanktop-spaghetti",
        label: "Spaghetti Strap Tank Top",
        image: tanktopSpag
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