import Navbar from "../components/Navbar";
import ProfileInfoCard from "../components/ProfileInfoCard";
import ProfileStatsCard from "../components/ProfileStatsCard";
import PurchaseHistory, { type Purchase } from "../components/PurchaseHistory";
import "./Profile.css";

export default function Profile() {
  const user = {
    username: "anewshoe",
    email: "anewshoe@example.com",
    memberSince: "July 14th, 2026",
  };

  const stats = {
    totalSpent: 123456789.67,
    mostExpensiveItemName: "Larp Item - 3 count, super super cool; bla bla bla description here bla bla...with a hyperlink attached",
  };

  const purchases: Purchase[] = [
    { id: "1", productName: "chud item 1", status: "In Transit", price: 4.99 },
    { id: "2", productName: "chud item 2 - a more detailed version", status: "Delivered", price: 99.99 },
    { id: "3", productName: "chud item 3 - crazu chud version, very expensive", status: "LOST", price: 600.00 },
    { id: "4", productName: "chud item 4 - idk, got tier", status: "Delivered", price: 123456789.67 },
  ];

  return (
    <>
      <Navbar />

      <main className="profile-page">
        <section className="profile-heading-row">
          <h1>Hi anewshoe!</h1>
          <button className="settings-button">Settings</button>
        </section>

        <section className="welcome-message">
          <p>Some random welcomingish comment to see all the user's stats.</p>
        </section>

        <section className="profile-summary">
          <ProfileInfoCard
            username={user.username}
            email={user.email}
            memberSince={user.memberSince}
          />

          <ProfileStatsCard
            totalSpent={stats.totalSpent}
            mostExpensiveItemName={stats.mostExpensiveItemName}
          />
        </section>

        <PurchaseHistory purchases={purchases} />
      </main>
    </>
  );
}