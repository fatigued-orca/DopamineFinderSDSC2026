type ProfileHeaderProps = {
  initials: string;
  onEditAvatar: () => void;
};

export default function ProfileHeader({ initials, onEditAvatar }: ProfileHeaderProps) {
  return (
    <section className="profile-title-row">
      <div className="profile-heading">
        <div className="avatar-header" aria-label={`Profile initials: ${initials}`}>
          <span>{initials}</span>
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