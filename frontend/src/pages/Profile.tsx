import { Navbar } from "../components/Navbar";
import { BackgroundStickers } from "../components/BackgroundStickers";
import ProfileHeader from "../components/ProfileHeader";
import ProfileInfoCard from "../components/ProfileInfoCard";
import ProfileStatsCard from "../components/ProfileStatsCard";
import PurchaseHistory, { type Purchase } from "../components/PurchaseHistory";
import "./Profile.css";

export default function Profile() {
  const user = {
    initials: "AS",
    username: "anewshoe",
    email: "anewshoe@email.com",
    memberSince: "Jul 14, 2020",
  };

  const mostExpensiveItem = {
    name: "Ceramic Vase — Nordic Edition",
    price: 1000000.01,
  };

  const purchases: Purchase[] = [
    {
      id: "1",
      name: "Ceramic Vase",
      date: "Jul 3, 2026",
      status: "In Transit",
      price: 400.99,
    },
    {
      id: "2",
      name: "Cozy Throw Blanket",
      date: "Jun 28, 2026",
      status: "Delivered",
      price: 0,
    },
    {
      id: "3",
      name: "Mini Mushroom Lamp",
      date: "Jun 20, 2024",
      status: "Delivered",
      price: 4.99,
    },
    {
      id: "4",
      name: "Pastel Desk Organizer",
      date: "Jun 12, 2024",
      status: "Delivered",
      price: 10.99,
    },
  ];

  return (
    <BackgroundStickers isDark={false}>
      <div className="profile-shell">
        <Navbar />

        <main className="profile-page">
          <ProfileHeader />

          <section className="profile-top-grid">
            <ProfileInfoCard user={user} />

            <ProfileStatsCard
              totalSpent={mostExpensiveItem.price}
              itemName={mostExpensiveItem.name}
            />
          </section>

          <PurchaseHistory purchases={purchases} />
        </main>
      </div>
    </BackgroundStickers>
  );
}
