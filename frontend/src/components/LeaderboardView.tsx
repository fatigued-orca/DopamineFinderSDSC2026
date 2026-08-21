import { useEffect, useState } from "react";
import { getCohortLeaderboard, getFriendsLeaderboard } from "../api/leaderboard";
// We display the cohort-provided refresh countdown (seconds)
import { LeagueProgression } from "./LeagueProgression";
import type { LeaderboardZone, LeagueTier } from "../types/leaderboard";
import Avatar from "./Avatar/Avatar";
import type { AvatarConfig } from "../types/avatar";
import styles from "./LeaderboardView.module.css";

const TIER_BADGE_CLASS: Record<LeagueTier, string> = {
  Bronze: "dpmn-badge-warning",
  Silver: "dpmn-badge-neutral",
  Gold: "dpmn-badge-highlight",
  Platinum: "dpmn-badge-info",
  Emerald: "dpmn-badge-success",
};

interface LeaderboardRow {
  userId: string;
  name: string | null;
  xp: number;
  level: number;
  rank: number;
  isCurrentUser: boolean;
  avatar: AvatarConfig;
  zone?: LeaderboardZone;
}

interface LeaderboardViewProps {
  scope: "public" | "friends";
}

export function LeaderboardView({ scope }: LeaderboardViewProps) {
  const [rows, setRows] = useState<LeaderboardRow[] | null>(null);
  const [tier, setTier] = useState<LeagueTier | null>(null);
  const [refreshSeconds, setRefreshSeconds] = useState<number | null>(null);
  const [expireDate, setExpireDate] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  
  function formatSeconds(s: number) {
    const days = Math.floor(s / 86400);
    s %= 86400;
    const hours = Math.floor(s / 3600);
    s %= 3600;
    const minutes = Math.floor(s / 60);
    if (days > 0) return `${days}d ${String(hours).padStart(2, '0')} hr ${String(minutes).padStart(2,'0')} min`;
    return `${String(hours).padStart(2, '0')} hr ${String(minutes).padStart(2,'0')} min`;
  }

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      try {
        if (scope === "public") {
          const result = await getCohortLeaderboard();
          if (cancelled) return;
          setTier(result.tier);
          setExpireDate(result.expireDate ?? null);
          setRows(
            result.entries.map((entry) => ({
              userId: entry.userId,
              name: entry.name,
              avatar: entry.avatar,
              xp: entry.weeklyXP,
              level: entry.level,
              rank: entry.rank,
              isCurrentUser: entry.isCurrentUser,
              zone: entry.zone,
            })),
          );
        } else {
          const result = await getFriendsLeaderboard();
          if (cancelled) return;
          setTier(null);
          setRows(
            result.entries.map((entry) => ({
              userId: entry.userId,
              name: entry.name,
              avatar: entry.avatar,
              xp: entry.experience,
              level: entry.level,
              rank: entry.rank,
              isCurrentUser: entry.isCurrentUser,
            })),
          );
        }
        if (!cancelled) setMessage("");
      } catch (error) {
        if (!cancelled) {
          setMessage(error instanceof Error ? error.message : "Could not load the leaderboard.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [scope]);

  // Live countdown updater based on expireDate
  useEffect(() => {
    const exp = expireDate;
    if (!exp) {
      setRefreshSeconds(null);
      return;
    }

    function update() {
      const ms = new Date(exp as string).getTime() - Date.now();
      setRefreshSeconds(Math.max(0, Math.floor(ms / 1000)));
    }

    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [expireDate]);

  if (isLoading) {
    return (
      <p className={`dpmn-supporting-text ${styles.centeredMessage}`}>
        {scope === "public" ? "Loading your league…" : "Loading your friends' standings…"}
      </p>
    );
  }

  if (message) {
    return <p className={`dpmn-supporting-text ${styles.centeredMessage}`}>{message}</p>;
  }

  if (!rows || rows.length === 0) {
    return (
      <p className={`dpmn-supporting-text ${styles.centeredMessage}`}>
        {scope === "public"
          ? "No league standings yet — earn some XP to get ranked."
          : "Add some friends to compare your total XP with them."}
      </p>
    );
  }

  return (
    <div className={styles.wrapper}>
      {scope === "public" && tier && <LeagueProgression currentTier={tier} />}

      <div className={styles.tierRow}>
            {scope === "public" && tier ? (
          <>
            <span className={`dpmn-badge ${TIER_BADGE_CLASS[tier]}`}>{tier} League</span>
                <span className="dpmn-supporting-text">Resets in: {refreshSeconds ? formatSeconds(refreshSeconds) : '—'}</span>
          </>
        ) : (
          <span className="dpmn-eyebrow dpmn-eyebrow-pink">Lifetime XP</span>
        )}
      </div>

      <ul className={styles.list}>
        {rows.map((row) => (
          <li
            key={row.userId}
            className={[
              styles.row,
              row.zone === "promotion" ? "dpmn-background-lime" : "",
              row.zone === "demotion" ? styles.demotionRow : "",
              row.isCurrentUser ? styles.currentUserRow : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <span className={styles.rank}>{row.rank}</span>
            <div className={styles.avatar}>
              <Avatar avatar={row.avatar} className={styles.avatarImage}/>
            </div>
            <strong className={styles.name}>
              {row.name ?? "DPMN User"}
              <span className="dpmn-badge dpmn-badge-violet">Lvl {row.level}</span>
              {row.isCurrentUser && <span className="dpmn-badge dpmn-badge-pink">You</span>}
            </strong>
            <span className={styles.xp}>{row.xp} XP</span>
            {row.zone === "promotion" && <span className="dpmn-badge dpmn-badge-success">Promotion</span>}
            {row.zone === "demotion" && <span className="dpmn-badge dpmn-badge-warning">Demotion</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
