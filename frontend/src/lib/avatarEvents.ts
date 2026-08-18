import type { AvatarConfig } from "../types/avatar";

const AVATAR_UPDATED_EVENT = "dpmn:avatar-updated";

export function notifyAvatarUpdated(avatar: AvatarConfig) {
  window.dispatchEvent(
    new CustomEvent<AvatarConfig>(AVATAR_UPDATED_EVENT, {
      detail: avatar,
    }),
  );
}

export function subscribeToAvatarUpdated(callback: (avatar: AvatarConfig) => void) {
  function handleAvatarUpdated(event: Event) {
    const avatarEvent = event as CustomEvent<AvatarConfig>;
    callback(avatarEvent.detail);
  }

  window.addEventListener(AVATAR_UPDATED_EVENT, handleAvatarUpdated);

  return () => {
    window.removeEventListener(AVATAR_UPDATED_EVENT, handleAvatarUpdated);
  };
}