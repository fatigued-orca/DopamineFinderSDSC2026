import { useEffect, useState } from "react";
import { useParams } from "react-router-dom"; //new
import { Navbar } from "../../components/Navbar";
import { BackgroundStickers } from "../../components/BackgroundStickers";
import ProfileHeader from "../../components/Profile/ProfileHeader";
import ProfileInfoCard from "../../components/Profile/ProfileInfoCard";
import ProfileStatsCard from "../../components/Profile/ProfileStatsCard";
import PurchaseHistory, { type Purchase } from "../../components/Profile/PurchaseHistory";
import "./Profile.css";

type ProfileApiData = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  // updatedAt: string;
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
              imageURL: purchase.productImageURL,
              date: new Date(
                purchase.purchasedAt,
              ).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              }),
              quantity: purchase.quantity,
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

  function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);

    if (parts.length === 0) {
      return "?";
    }

    if (parts.length === 1) {
      return parts[0].charAt(0).toUpperCase();
    }

    return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
  }


  const initials = getInitials(profile.name);

  const user = {
    name: profile.name || "Unnamed user!!",
    email: profile.email,
    memberSince: new Date(profile.createdAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    })
  };


  return (
    <BackgroundStickers isDark={false}>
      <div className="profile-shell">
        <Navbar />

        <main className="profile-page">
          <ProfileHeader initials={initials} />

          <section className="profile-top-grid">
            <ProfileInfoCard user={user} />

            <ProfileStatsCard
              totalSpent={stats.totalSpent}
              itemName={
                stats.mostExpensiveItem?.productName ??
                "No purchases yet"
              }
              itemPrice={
                stats.mostExpensiveItem?.priceAtPurchase ?? null
              }
              itemImageURL={
                stats.mostExpensiveItem?.productImageURL
              }
              productId={
                stats.mostExpensiveItem?.productId
              }
            />
          </section>

          <PurchaseHistory purchases={purchases} userId={userId!} />
        </main>
      </div>
    </BackgroundStickers>
  );
}

function formatPurchaseStatus(status: string): Purchase["status"]{
  switch (status.trim().toLowerCase()) {
    case "order placed":
    case "order_placed":
      return "Placed";

    case "shipped":
      return "Shipped";

    case "out for delivery":
    case "out_for_delivery":
      return "Out for Delivery";

    case "delivered":
      return "Delivered";

    default: 
      console.warn("Unknown purchase status received:", status);
      return "Unknown..."

  }
}