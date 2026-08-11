type User = {
  name: string;
  email: string;
  memberSince: string;
};

type ProfileInfoCardProps = {
  user: User;
  onHoverChange?: (isHovered: boolean) => void;
};

export default function ProfileInfoCard({ user, onHoverChange }: ProfileInfoCardProps) {
  return (
    <article className="dpmn-card dpmn-card-padded dpmn-card-pink dpmn-card-playful card-3 profile-info-card"
        onMouseEnter={() => onHoverChange?.(true)}
        onMouseLeave={() => onHoverChange?.(false)}
    >
      <div className="profile-card-heading">
        <div>
          <span className="dpmn-eyebrow dpmn-eyebrow-pink">Account</span>
          <h2>My Details</h2>
        </div>

        <span className="profile-card-decoration profile-card-decoration-pink" aria-hidden="true">
          ●
        </span>
      </div>

      <dl className="profile-info-list">
        <div className="profile-info-row">
          <div className="profile-info-icon profile-info-icon-blue" aria-hidden="true">
            👤
          </div>

          <div className="profile-info-text">
            <dt>Name</dt>
            <dd>{user.name}</dd>
          </div>
        </div>

        <div className="profile-info-row">
          <div className="profile-info-icon profile-info-icon-pink" aria-hidden="true">
            ✉
          </div>

          <div className="profile-info-text">
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </div>
        </div>

        <div className="profile-info-row">
          <div className="profile-info-icon profile-info-icon-lime" aria-hidden="true">
            ▣
          </div>

          <div className="profile-info-text">
            <dt>Member Since</dt>
            <dd>{user.memberSince}</dd>
          </div>
        </div>
      </dl>
    </article>
  );
}