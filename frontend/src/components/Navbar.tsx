//Subject to change based on team agreement
import "./Navbar.css";

export default function Navbar() {
  return (
    <header className="profile-navbar">
      <div className="profile-logo">DPMN</div>

      <input
        className="profile-search"
        type="text"
        placeholder="Search"
        aria-label="Search"
      />

      <nav className="profile-nav-buttons">
        <button>My Room</button>
        <button>Cart/Basket</button>
        <button>Profile</button>
      </nav>
    </header>
  );
}