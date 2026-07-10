type ProfileNavbarProps = {
  initials: string;
};

export default function ProfileNavbar({ initials }: ProfileNavbarProps) {
  return (
    <header className="profile-navbar">
      <div className="brand">DPMN</div>

      <nav className="nav-links">
        <a>⌂ Feed</a>
        <a>♡ Wishlist</a>
        <a>◇ Orders</a>
        <a>▦ Showcase</a>
        <a>♧ Friends</a>
      </nav>

      <div className="nav-actions">
        <button className="active-profile">♙ Profile</button>
        <span className="coin">● 2,140</span>
        <button className="moon">◐</button>
        <div className="avatar-small">{initials}</div>
      </div>
    </header>
  );
}