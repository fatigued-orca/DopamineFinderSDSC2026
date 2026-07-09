type ProfileInfoCardProps = {
  username: string;
  email: string;
  memberSince: string;
};

export default function ProfileInfoCard({
  username,
  email,
  memberSince,
}: ProfileInfoCardProps) {
  return (
    <article className="profile-info-card">
      <p>
        <span>user:</span>
        <strong>{username}</strong>
      </p>

      <p>
        <span>email:</span>
        <strong>{email}</strong>
      </p>

      <p>
        <span>member since:</span>
        <strong>{memberSince}</strong>
      </p>
    </article>
  );
}