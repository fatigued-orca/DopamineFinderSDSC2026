import { useEffect, useState, type FormEvent } from "react";
import { formatDistanceToNow } from "date-fns";
import { Link } from "react-router-dom";
import { addFriend, getFriendCode, listFriends } from "../api/friends";
import { BackgroundStickers } from "../components/BackgroundStickers";
<<<<<<< HEAD
import { LeaderboardView } from "../components/LeaderboardView";
=======
import { LoginRequired } from "../components/LoginRequired";
>>>>>>> origin/main
import { Navbar } from "../components/Navbar";
import { useCurrentUser } from "../hooks/useCurrentUser";
import type { FriendView } from "../types/friend";
import styles from "./FriendsPage.module.css";

const AVATAR_COLORS = ["#ff006d", "#7d00f5", "#13b5ea", "#82ed00", "#ff7d00", "#a236ff"];

export function FriendsPage() {
  const { user, isLoading: isUserLoading } = useCurrentUser();
  const [friends, setFriends] = useState<FriendView[]>([]);
  const [myFriendCode, setMyFriendCode] = useState("");
  const [friendCodeInput, setFriendCodeInput] = useState("");
  const [copyLabel, setCopyLabel] = useState("Copy");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [leaderboardScope, setLeaderboardScope] = useState<"friends" | "public">("public");

  useEffect(() => {
    if (isUserLoading) return;

    if (!user) {
      setFriends([]);
      setMyFriendCode("");
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function loadFriendData() {
      const [codeResult, friendsResult] = await Promise.allSettled([getFriendCode(), listFriends()]);
      if (cancelled) return;

      if (codeResult.status === "fulfilled") {
        setMyFriendCode(codeResult.value.friendCode);
      }
      if (friendsResult.status === "fulfilled") {
        setFriends(friendsResult.value);
      }

      const errors = [codeResult, friendsResult]
        .filter((result): result is PromiseRejectedResult => result.status === "rejected")
        .map((result) => result.reason);
      if (errors.length > 0) {
        const firstError = errors[0];
        setMessage(firstError instanceof Error ? firstError.message : "Could not load all friend data.");
      } else {
        setMessage("");
      }
      setIsLoading(false);
    }

    void loadFriendData();
    return () => {
      cancelled = true;
    };
  }, [isUserLoading, user]);

  async function copyFriendCode() {
    if (!myFriendCode) return;

    try {
      await navigator.clipboard.writeText(myFriendCode);
      setCopyLabel("Copied!");
      window.setTimeout(() => setCopyLabel("Copy"), 1600);
    } catch {
      setCopyLabel("Copy failed");
      window.setTimeout(() => setCopyLabel("Copy"), 1600);
    }
  }

  async function handleAddFriend(event: FormEvent) {
    event.preventDefault();
    const normalizedCode = friendCodeInput.trim();

    if (!normalizedCode) {
      setMessage("Enter a friend code first.");
      return;
    }

    setIsAdding(true);
    setMessage("");

    try {
      const addedFriend = await addFriend(normalizedCode);
      const alreadyListed = friends.some((friend) => friend.id === addedFriend.id);
      setFriends((current) => {
        if (current.some((friend) => friend.id === addedFriend.id)) return current;
        return [addedFriend, ...current];
      });
      setFriendCodeInput("");
      setMessage(
        alreadyListed
          ? `${addedFriend.name ?? "This user"} is already your friend.`
          : `${addedFriend.name ?? "Friend"} was added.`,
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not add friend.");
    } finally {
      setIsAdding(false);
    }
  }

  return (
    <div className={styles.page}>
      <BackgroundStickers isDark={false}>
        <Navbar activeItem="Friends" />

        <main className={styles.main}>
          {isUserLoading ? (
            <div className={styles.accessMessage}>Checking your account…</div>
          ) : !user ? (
            <LoginRequired
              title="Log in to view Friends"
              description="Your friend code, friends list, and recent activity are connected to your account."
              redirectTo="/friends"
            />
          ) : (
            <>
              <h1 className={styles.title}>Friends</h1>

              <section className={styles.codeGrid}>
          <article className={`${styles.panel} ${styles.codePanel}`}>
            <h2 className={`${styles.eyebrow} ${styles.cyan}`}>Your friend code</h2>
            <div className={styles.friendCodeRow}>
              <code>{isLoading ? "Loading..." : myFriendCode || "Unavailable"}</code>
              <button type="button" className={styles.copyButton} onClick={copyFriendCode} disabled={!myFriendCode}>
                <CopyIcon /> {copyLabel}
              </button>
            </div>
          </article>

          <article className={`${styles.panel} ${styles.addPanel}`}>
            <h2 className={`${styles.eyebrow} ${styles.orange}`}>Add a friend</h2>
            <form className={styles.addForm} onSubmit={handleAddFriend}>
              <input
                value={friendCodeInput}
                onChange={(event) => {
                  setFriendCodeInput(event.target.value);
                  setMessage("");
                }}
                placeholder="Enter 8-digit code"
                aria-label="Friend code"
                maxLength={8}
                inputMode="numeric"
                pattern="[0-9]{8}"
                disabled={isLoading}
              />
              <button type="submit" disabled={isLoading || isAdding}>
                <UserPlusIcon /> {isAdding ? "Adding..." : "Add"}
              </button>
            </form>
            {message && (
              <p className={styles.formMessage} role="status">
                {message}
              </p>
            )}
          </article>
              </section>

              <section className={styles.dashboardGrid}>
          <article className={`${styles.panel} ${styles.activityPanel}`}>
            <header className={styles.panelHeader}>
              <h2 className={`${styles.eyebrow} ${styles.purple}`}><span aria-hidden="true">◷</span> Recent activity</h2>
              <span>Only visible to you</span>
            </header>
            <ul className={styles.activityList}>
              {friends.map((friend) => (
                <li key={friend.id}>
                  <span className={styles.activityIcon}><UserPlusIcon /></span>
                  <span className={styles.activityText}>
                    <strong>You became friends with {friend.name ?? "a DPMN user"}</strong>
                  </span>
                  <time dateTime={friend.friendedAt}>
                    {formatDistanceToNow(new Date(friend.friendedAt), { addSuffix: true })}
                  </time>
                </li>
              ))}
            </ul>
          </article>

          <article className={`${styles.panel} ${styles.friendsPanel}`}>
            <header className={styles.panelHeader}>
              <h2 className={`${styles.eyebrow} ${styles.pink}`}><span aria-hidden="true">♧</span> My friends</h2>
              <span className={styles.count}>{friends.length}</span>
            </header>
            <ul className={styles.friendList}>
              {friends.map((friend, index) => (
                <li key={friend.id}>
                  <span className={styles.avatar} style={{ backgroundColor: AVATAR_COLORS[index % AVATAR_COLORS.length] }}>
                    {(friend.name ?? "F").charAt(0).toUpperCase()}
                  </span>
                  <strong>{friend.name ?? "DPMN Friend"}</strong>
                  <Link to={`/users/${friend.id}/wishlist`} className={styles.wishlistButton}>♥ Wishlist</Link>
                </li>
              ))}
            </ul>
          </article>
              </section>

              <section className={`${styles.panel} ${styles.leaderboardPanel}`}>
          <header className={styles.panelHeader}>
            <h2 className={`${styles.eyebrow} ${styles.gold}`}><span aria-hidden="true">🏆</span> Leaderboard</h2>
            <div className={styles.scopeToggle} aria-label="Leaderboard audience">
              <button
                type="button"
                className={leaderboardScope === "friends" ? styles.activeScope : ""}
                onClick={() => setLeaderboardScope("friends")}
              >
                <FriendsIcon /> Friends
              </button>
              <button
                type="button"
                className={leaderboardScope === "public" ? styles.activeScope : ""}
                onClick={() => setLeaderboardScope("public")}
              >
                <GlobeIcon /> Public
              </button>
            </div>
          </header>
          <LeaderboardView scope={leaderboardScope} />
              </section>
            </>
          )}
        </main>
      </BackgroundStickers>
    </div>
  );
}

function CopyIcon() {
  return (
    <svg className={styles.buttonIcon} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="8" y="8" width="11" height="11" rx="2" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
    </svg>
  );
}

function UserPlusIcon() {
  return (
    <svg className={styles.buttonIcon} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0M18 7v6M15 10h6" />
    </svg>
  );
}

function FriendsIcon() {
  return (
    <svg className={styles.buttonIcon} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="9" cy="8" r="3" />
      <path d="M3 19a6 6 0 0 1 12 0M16 6.5a3 3 0 0 1 0 5.8M17 15a5 5 0 0 1 4 4" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg className={styles.buttonIcon} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  );
}
