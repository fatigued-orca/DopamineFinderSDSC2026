type User = {
  username: string;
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
            <p>username</p>
            <strong>{user.username}</strong>
          </div>
        </div>

        <div className="info-row">
          <div className="info-icon pink">✉</div>

          <div className="info-text">
            <p>email</p>
            <strong>{user.email}</strong>
          </div>
        </div>

        <div className="info-row">
          <div className="info-icon green">▣</div>

          <div className="info-text">
            <p>member since</p>
            <strong>{user.memberSince}</strong>
          </div>
        </div>
      </div>
    </article>
  );
}