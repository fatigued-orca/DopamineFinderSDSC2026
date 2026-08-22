import Avatar from "../Avatar/Avatar";
import type { AvatarConfig } from "../../types/avatar";
import { getLevelProgress } from "../../lib/leveling";

type ProfileHeaderProps = {
  avatar: AvatarConfig;
  experience: number;
  onEditAvatar: () => void;
};

export default function ProfileHeader({ avatar, experience, onEditAvatar }: ProfileHeaderProps) {
  const progress = getLevelProgress(experience);

  return (
    <section className="profile-title-row">
      <div className="profile-heading">
        <div className="avatar-header-wrap">
          <div className="avatar-header" aria-label="Profile avatar">
            <Avatar
              avatar={avatar}
              className="profile-header-avatar"
            />
          </div>
          <span className="profile-level-badge" tabIndex={0} aria-label={`Level ${progress.level}`}>
            Lvl {progress.level}
            <span className="profile-level-tooltip" role="tooltip">
              {progress.currentLevelXp.toLocaleString()} / {progress.xpToNextLevel.toLocaleString()} XP
              <br />
              to level {progress.level + 1}
            </span>
          </span>
        </div>

        <div className="profile-heading-text">
          <h1 className="dpmn-page-title">
            My Profile
            <span className="profile-title-sparkle" aria-hidden="true">
              ✦
            </span>
          </h1>

          <p className="dpmn-supporting-text">
            Your stats, account details, and latest purchases.
          </p>
        </div>
      </div>

      <button
        type="button"
        className="dpmn-button dpmn-button-outline-violet avatar-button"
        onClick={onEditAvatar}
      >
        Edit Avatar
      </button>
    </section>
  );
}