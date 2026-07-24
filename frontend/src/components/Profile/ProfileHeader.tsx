type ProfileHeaderProps = {
  initials: string;
};

export default function ProfileHeader({ initials }: ProfileHeaderProps) {
  return (
    <section className="profile-title-row">
      <div className="profile-heading">
        {/* <span className="sparkle">✦</span> */}

        <div className="avatar-header">
          {initials}
        </div>

        <h1>
          My Profile
          <span className="flower">✤</span>
        </h1>
      </div>

      <button
        type="button"
        className="settings-button"
      >
        ⚙ Settings
      </button>
    </section>
  );
}