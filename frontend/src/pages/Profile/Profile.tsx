import { useEffect, useState } from "react";
import { useParams } from "react-router-dom"; //new
import { Navbar } from "../../components/Shared/Navbar";
import { BackgroundStickers } from "../../components/Shared/BackgroundStickers";
import ProfileHeader from "../../components/Profile/ProfileHeader";
import ProfileInfoCard from "../../components/Profile/ProfileInfoCard";
import ProfileStatsCard from "../../components/Profile/ProfileStatsCard";
import PurchaseHistory, { type Purchase } from "../../components/Profile/PurchaseHistory";
import "./Profile.css";

type ProfileApiData = {
  _id: string;
  userId: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  createdAt: string;
  updatedAt: string;
};

type MostExpensiveItem = {
  productId: string;
  productName: string;
  productImageURL?: string;
  priceAtPurchase: number;
  quantity: number;
};

type StatsApiData = {
  totalSpent: number;
  mostExpensiveItem: MostExpensiveItem | null;
};

type PurchaseApiData = {
  orderId: string;
  shipmentId: string;
  trackingNumber: string;
  productId: string;
  productName: string;
  productImageURL?: string;
  priceAtPurchase: number;
  quantity: number;
  status: string;
  purchasedAt: string;
};

const API_BASE_URL = "http://localhost:4000/api/profile";
// const TEST_USER_ID = "507f1f77bcf86cd799439011";

// function getCurrentUserId(): string {
//   // TODO: Replace with user ID from login/signup feature.
//   return TEST_USER_ID;
// }

// const userId = getCurrentUserId();

export default function Profile() {
  const { userId } = useParams<{ userId: string }>(); //new
  const [profile, setProfile] = useState<ProfileApiData | null>(null);
  const [stats, setStats] = useState<StatsApiData | null>(null);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProfileData() {
      if (!userId) { //new
        setError("No user ID was provided.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(`${API_BASE_URL}/${userId}`);

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result?.message ?? "Failed to load profile information.");
        }

        const profileResult = result as {
          profile: ProfileApiData;
          stats: StatsApiData;
          purchaseHistory: PurchaseApiData[];
        };

        setProfile(profileResult.profile);
        setStats(profileResult.stats);

        const formattedPurchases: Purchase[] =
          profileResult.purchaseHistory
            .slice(0, 4)
            .map((purchase) => ({
              id: purchase.shipmentId,
              trackingNumber: purchase.trackingNumber,
              name: purchase.productName,
              date: new Date(
                purchase.purchasedAt,
              ).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              }),
              status: formatPurchaseStatus(
                purchase.status,
              ),
              price: purchase.priceAtPurchase * purchase.quantity
            }));

        setPurchases(formattedPurchases);
      } catch (error: unknown) {
        console.error("Profile fetch failed:", error);

        setError(
          error instanceof Error
            ? error.message
            : "An unexpected error occurred.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    void fetchProfileData();
  }, [userId]); //edit

  //Temp loading page 
  if (isLoading) {
    return (
      <BackgroundStickers isDark={false}>
        <div className="profile-shell">
          <Navbar />
          <main className="profile-page">
            <p>Loading profile...</p>
          </main>
        </div>
      </BackgroundStickers>
    );
  }

  //errors
  if (error) {
    return (
      <BackgroundStickers isDark={false}>
        <div className="profile-shell">
          <Navbar />
          <main className="profile-page">
            <p>{error}</p>
          </main>
        </div>
      </BackgroundStickers>
    );
  }

  if (!profile || !stats) {
    return (
      <BackgroundStickers isDark={false}>
        <div className="profile-shell">
          <Navbar />
          <main className="profile-page">
            <p>Profile data is unavailable.</p>
          </main>
        </div>
      </BackgroundStickers>
    );
  }

  const user = {
    initials: `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase(),
    username: profile.username,
    email: profile.email,
    memberSince: new Date(profile.createdAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  };


  return (
    <BackgroundStickers isDark={false}>
      <div className="profile-shell">
        <Navbar />

        <main className="profile-page">
          <ProfileHeader />

          <section className="profile-top-grid">
            <ProfileInfoCard user={user} />

            <ProfileStatsCard
              totalSpent={stats.totalSpent}
              itemName={stats.mostExpensiveItem?.productName ?? "No purchases yet"}
            />
          </section>

          <PurchaseHistory purchases={purchases} />
        </main>
      </div>
    </BackgroundStickers>
  );
}

function formatPurchaseStatus(status: string): Purchase["status"]{
  switch (status.trim().toLowerCase()) {
    case "placed":
      return "Placed";

    case "shipped":
      return "Shipped";

    case "out for delivery":
      return "Out for Delivery";

    case "delivered":
      return "Delivered";

    default: return "Unknown..."

  }
}