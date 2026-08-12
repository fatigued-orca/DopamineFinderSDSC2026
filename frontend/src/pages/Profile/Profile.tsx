import { useEffect, useState } from "react";
import { Navbar } from "../../components/Navbar";
import { BackgroundStickers } from "../../components/BackgroundStickers";
import ProfileHeader from "../../components/Profile/ProfileHeader";
import ProfileInfoCard from "../../components/Profile/ProfileInfoCard";
import ProfileStatsCard from "../../components/Profile/ProfileStatsCard";
import PurchaseHistory, { type Purchase } from "../../components/Profile/PurchaseHistory";
import { DPMNcoloring } from "../../lib/dpmncoloring";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { LoginRequiredCard } from "../../components/LoginRequiredCard";
import AvatarEditor from "../../components/Avatar/AvatarEditor";
import type { AvatarConfig } from "../../types/avatar";
import { updateAvatar } from "../../api/avatar";
import "./Profile.css";

type ProfileApiData = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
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
  const { user: currentUser, isLoading: isUserLoading } = useCurrentUser();
  const [profile, setProfile] = useState<ProfileApiData | null>(null);
  const [stats, setStats] = useState<StatsApiData | null>(null);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredCardColor, setHoveredCardColor] = useState<string | null>(null);

  //temporary: for frontend testing purposes
  // const [avatar, setAvatar] = useState<AvatarConfig>({
  // skinId: "base-pink",
  // hairId: "hair-1",
  // faceId: "happy",
  // bottomId: "jeans",
  // topId: "dpmn-shirt",
  // itemId: "credit-card",
  // });
  //////////////////

  const [isAvatarEditorOpen, setIsAvatarEditorOpen] = useState(false);
  const [avatar, setAvatar] = useState<AvatarConfig | null>(null);

  useEffect(() => {
    if (currentUser?.avatar) {
      setAvatar(currentUser.avatar);
    }
  }, [currentUser?.avatar]);

  useEffect(() => {
    if (isUserLoading) {
        return;
    }
    if (!currentUser) {
        setProfile(null);
        setStats(null);
        setPurchases([]);
        setIsLoading(false);
        setError(null);
        return;
    }

    async function fetchProfileData() {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(API_BASE_URL, {
          credentials: "include",
        });

        const result = await response.json().catch(() => null);

        if (!response.ok) {
          if (response.status === 401) {
            throw new Error("You must log in to view your profile.");
          }

          throw new Error(
            result?.message ?? "Failed to load profile information.",
          );
        }

        const profileResult = result as {
          profile: ProfileApiData;
          stats: StatsApiData;
          purchaseHistory: PurchaseApiData[];
        };

        setProfile(profileResult.profile);
        setStats(profileResult.stats);

        const formattedPurchases = profileResult.purchaseHistory
          .slice(0, 4)
          .map<Purchase>((purchase) => ({
            id: purchase.shipmentId,
            trackingNumber: purchase.trackingNumber,
            name: purchase.productName,
            imageURL: purchase.productImageURL,
            date: new Date(purchase.purchasedAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
            quantity: purchase.quantity,
            status: formatPurchaseStatus(purchase.status),
            price: purchase.priceAtPurchase * purchase.quantity,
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
  }, [isUserLoading, currentUser]);

    if (isUserLoading) {
        return (
            <ProfilePageFrame>
                <div className="profile-access-message">
                    Checking your Profile...
                </div>
            </ProfilePageFrame>
        );
    }

  if (!currentUser) {
    return (
        <ProfilePageFrame>
            <LoginRequiredCard
                title="Log in to view Profile"
                description="Your profile details, shopping statistics, and purchase history are connected to your account."
            />
        </ProfilePageFrame>
    );
  }

  if (isLoading) {
    // return (
    //   <ProfilePageFrame>
    //     <div className="profile-message dpmn-card dpmn-card-multicolor">
    //       <h1>Loading profile</h1>
    //       <p className="dpmn-supporting-text">Gathering your latest stats...</p>
    //     </div>
    //   </ProfilePageFrame>
    // );
        return (
            <ProfilePageFrame>
                <div className="profile-access-message">
                    Gathering your latest stats...
                </div>
            </ProfilePageFrame>
        );
  }

  if (error) {
    // return (
    //   <ProfilePageFrame>
    //     <div className="profile-message dpmn-card dpmn-card-pink">
    //       <h1>Profile unavailable</h1>
    //       <p className="dpmn-supporting-text">{error}</p>
    //     </div>
    //   </ProfilePageFrame>
    // );
    return (
        <ProfilePageFrame>
            <div className="profile-access-message">
                <span aria-hidden="true">?</span>
                <h4>No profile data</h4>
                <p className="dpmn-supporting-text">Profile data is currently unavailable.</p>
            </div>
        </ProfilePageFrame>
    );  
  }

  if (!profile || !stats) {
    // return (
    //   <ProfilePageFrame>
    //     <div className="profile-message dpmn-card dpmn-card-gold">
    //       <span className="profile-message-icon" aria-hidden="true">
    //         ?
    //       </span>
    //       <h1>No profile data</h1>
    //       <p className="dpmn-supporting-text">Profile data is currently unavailable.</p>
    //     </div>
    //   </ProfilePageFrame>
    // );
    return (
        <ProfilePageFrame>
            <div className="profile-access-message">
                <span aria-hidden="true">?</span>
                <h4>No profile data</h4>
                <p className="dpmn-supporting-text">Profile data is currently unavailable.</p>
            </div>
        </ProfilePageFrame>
    );  
  }

  const initials = getInitials(profile.name);

  const user = {
    name: profile.name || "Unnamed user",
    email: profile.email,
    memberSince: new Date(profile.createdAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  };

  async function handleAvatarSave(updatedAvatar: AvatarConfig) {
    try {
      const savedAvatar = await updateAvatar(updatedAvatar);
      setAvatar(savedAvatar);
      setIsAvatarEditorOpen(false);

    } catch (error) {
      console.error("Avatar update failed:", error);
    }
  }

  return (
    <ProfilePageFrame hoverColor={hoveredCardColor}>
      <ProfileHeader initials={initials} onEditAvatar={() => setIsAvatarEditorOpen(true)} />

      <section className="profile-top-grid">
        <ProfileInfoCard 
            user={user} 
            onHoverChange={(isHovered) => setHoveredCardColor(isHovered ? DPMNcoloring.pink : null) }
        />

        <ProfileStatsCard
            totalSpent={stats.totalSpent}
            itemName={stats.mostExpensiveItem?.productName ?? "No purchases yet"}
            itemPrice={stats.mostExpensiveItem?.priceAtPurchase ?? null}
            itemImageURL={stats.mostExpensiveItem?.productImageURL}
            productId={stats.mostExpensiveItem?.productId}
            onHoverChange={(isHovered) => setHoveredCardColor(isHovered ? DPMNcoloring.blue : null) }
        />
      </section>

      <PurchaseHistory 
        purchases={purchases} 
        onHoverChange={(isHovered) => setHoveredCardColor(isHovered ? DPMNcoloring.gold : null) }
      />
      {isAvatarEditorOpen && avatar && (
        <AvatarEditor
          avatar={avatar}
          onClose={() => setIsAvatarEditorOpen(false)}
          onSave={handleAvatarSave}
        />
      )}
    </ProfilePageFrame>
  );
}

function ProfilePageFrame({ children, hoverColor = null }: {
    children: React.ReactNode;
    hoverColor?: string | null;
}) {
    return (
        <BackgroundStickers isDark={false} hoverColor={hoverColor}>
            <div className="profile-shell">
                <Navbar activeItem="Profile" />
                <main className="profile-page">{children}</main>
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

function formatPurchaseStatus(status: string): Purchase["status"] {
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

    case "lost":
      return "Lost";

    default:
      console.warn("Unknown purchase status received:", status);
      return "Unknown...";
  }
}