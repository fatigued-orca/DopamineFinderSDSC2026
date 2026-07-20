type User = {
  name: string;
  email: string;
  memberSince: string;
};

type ProfileInfoCardProps = {
  user: User;
};

export default function ProfileInfoCard({ user }: ProfileInfoCardProps) {
  return (
    <article className="profile-card info-card">
      <div className="info-list">
        <div className="info-row">
          <div className="info-icon blue">👤</div>

          <div className="info-text">
            <p>Name</p>
            <strong>{user.name}</strong>
          </div>
        </div>

        <div className="info-row">
          <div className="info-icon pink">✉</div>

          <div className="info-text">
            <p>Email</p>
            <strong>{user.email}</strong>
          </div>
        </div>

        <div className="info-row">
          <div className="info-icon green">▣</div>

          <div className="info-text">
            <p>Member Since</p>
            <strong>{user.memberSince}</strong>
          </div>
        </div>
      </div>
    </article>
  );
}