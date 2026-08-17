import type { AvatarConfig } from "../../types/avatar";
import {
    bottomOptions,
    faceOptions,
    hairOptions,
    itemOptions,
    skinOptions,
    topOptions
} from "./avatarOptions";
import "./Avatar.css";

type AvatarProps = {
    avatar: AvatarConfig;
    className?: string;
};

function findImage(options: { id: string; image: string }[], id: string): string | null {
    return options.find((option) => option.id === id)?.image ?? null;
}

export default function Avatar({avatar, className = ""}: AvatarProps) {
    const skin = findImage(skinOptions, avatar.skinId);
    const face = findImage(faceOptions, avatar.faceId);
    const bottom = findImage(bottomOptions, avatar.bottomId);
    const top = findImage(topOptions, avatar.topId);
    const item = avatar.itemId ? findImage(itemOptions, avatar.itemId) : null;
    const hair = avatar.hairId ? hairOptions.find((option) => option.id === avatar.hairId) ?? null : null;

    return (
        <div className={`avatar-renderer ${className}`}>
            {hair?.backImage && (
                <img src={hair.backImage} className="avatar-layer" alt="" draggable={false}/>
            )}

            {skin && (
                <img src={skin} className="avatar-layer" alt="" draggable={false}/>
            )}

            {face && (
                <img src={face} className="avatar-layer" alt="" draggable={false}/>
            )}

            {bottom && (
                <img src={bottom} className="avatar-layer" alt="" draggable={false}/>
            )}

            {top && (
                <img src={top} className="avatar-layer" alt="" draggable={false}/>
            )}

            {hair?.frontImage && (
                <img src={hair.frontImage} className="avatar-layer" alt="" draggable={false}/>
            )}

            {item && (
                <img src={item} className="avatar-layer" alt="" draggable={false}/>
            )}
        </div>
    );
}