import { useEffect, useState } from "react";
import { request } from "../api/client";
import styles from "./DailyCardFlip.module.css";
import { publishDopumBalance } from "../lib/dopumEvents";

const CARD_LABELS = ["Lucky Spark", "Mystery Bolt", "Golden Star"];
const STORAGE_KEY_PREFIX = "dpmn-daily-card-flip";
const DAY_IN_MS = 24 * 60 * 60 * 1000;

interface SavedDailyGame {
  expiresAt: number;
  jackpotIndex: number;
  selectedIndex: number | null;
  rewardClaimed?: boolean;
}

interface DailyCardFlipHoverProps {
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export function DailyCardFlipPreview({
  onPlay,
  onMouseEnter,
  onMouseLeave,
}: { onPlay: () => void } & DailyCardFlipHoverProps) {
  return (
    <button
      className={`${styles.preview} dpmn-card-playful card-2`}
      type="button"
      onClick={onPlay}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      aria-label="Play Daily Card Flip"
    >
      <span className={styles.previewCards} aria-hidden="true">
        <span>?</span>
        <span>?</span>
        <span>?</span>
      </span>
      <span className={styles.previewContent}>
        <strong>Daily Card Flip</strong>
        <small>Pick one of three cards to find today&apos;s jackpot</small>
        <span className={styles.playButton}>Play today&apos;s game</span>
      </span>
    </button>
  );
}

export function DailyCardFlip({
  userId,
  onMouseEnter,
  onMouseLeave,
}: { userId: string } & DailyCardFlipHoverProps) {
  const storageKey = `${STORAGE_KEY_PREFIX}:${userId}`;
  const [jackpotIndex, setJackpotIndex] = useState(() => Math.floor(Math.random() * CARD_LABELS.length));
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [isReady, setIsReady] = useState(false);
  const [rewardClaimed, setRewardClaimed] = useState(false);
  const [isClaimingReward, setIsClaimingReward] = useState(false);
  const [rewardError, setRewardError] = useState("");
  const hasPicked = selectedIndex !== null;
  const wonJackpot = selectedIndex === jackpotIndex;

  useEffect(() => {
    let cancelled = false;

    async function loadDailyGame() {
      let serverResetAt: number | null = null;

      try {
        const scavenger = await request<{ expiresAt?: string }>("/api/scavenger-hunt/hint");
        const parsedReset = scavenger.expiresAt ? new Date(scavenger.expiresAt).getTime() : Number.NaN;
        if (Number.isFinite(parsedReset)) serverResetAt = parsedReset;
      } catch {
        // If the scavenger endpoint is unavailable, retain a valid saved reset
        // or fall back to 24 hours so the decorative game remains playable.
      }

      let saved: SavedDailyGame | null = null;
      try {
        saved = JSON.parse(localStorage.getItem(storageKey) ?? "null") as SavedDailyGame | null;
      } catch {
        localStorage.removeItem(storageKey);
      }

      const currentTime = Date.now();
      let nextReset = serverResetAt ?? (saved && saved.expiresAt > currentTime ? saved.expiresAt : currentTime + DAY_IN_MS);
      while (nextReset <= currentTime) nextReset += DAY_IN_MS;

      if (cancelled) return;

      if (saved && saved.expiresAt === nextReset) {
        setJackpotIndex(saved.jackpotIndex);
        setSelectedIndex(saved.selectedIndex);
        setRewardClaimed(saved.rewardClaimed ?? false);
      } else {
        const nextJackpot = Math.floor(Math.random() * CARD_LABELS.length);
        setJackpotIndex(nextJackpot);
        setSelectedIndex(null);
        setRewardClaimed(false);
        localStorage.setItem(
          storageKey,
          JSON.stringify({ expiresAt: nextReset, jackpotIndex: nextJackpot, selectedIndex: null, rewardClaimed: false }),
        );
      }

      setExpiresAt(nextReset);
      setNow(currentTime);
      setIsReady(true);
    }

    void loadDailyGame();
    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const currentTime = Date.now();
      setNow(currentTime);

      if (expiresAt && currentTime >= expiresAt) {
        let nextReset = expiresAt + DAY_IN_MS;
        while (nextReset <= currentTime) nextReset += DAY_IN_MS;
        const nextJackpot = Math.floor(Math.random() * CARD_LABELS.length);

        setExpiresAt(nextReset);
        setJackpotIndex(nextJackpot);
        setSelectedIndex(null);
        setRewardClaimed(false);
        setRewardError("");
        localStorage.setItem(
          storageKey,
          JSON.stringify({ expiresAt: nextReset, jackpotIndex: nextJackpot, selectedIndex: null, rewardClaimed: false }),
        );
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [expiresAt, storageKey]);

  useEffect(() => {
    if (!isReady || selectedIndex === null || selectedIndex !== jackpotIndex || !expiresAt || rewardClaimed) return;

    let cancelled = false;
    setIsClaimingReward(true);
    setRewardError("");

    void request<{ awarded: boolean; rewardAmount: number; currencyBalance: number }>(
      "/api/user/currency/daily-card-flip-reward",
      {
        method: "POST",
        body: JSON.stringify({ roundExpiresAt: new Date(expiresAt).toISOString() }),
      },
    )
      .then((result) => {
        if (cancelled) return;
        setRewardClaimed(true);
        publishDopumBalance(result.currencyBalance);
        localStorage.setItem(
          storageKey,
          JSON.stringify({ expiresAt, jackpotIndex, selectedIndex, rewardClaimed: true }),
        );
      })
      .catch(() => {
        if (!cancelled) setRewardError("Your Dopum reward could not be added. Refresh to try again.");
      })
      .finally(() => {
        if (!cancelled) setIsClaimingReward(false);
      });

    return () => {
      cancelled = true;
    };
  }, [expiresAt, isReady, jackpotIndex, rewardClaimed, selectedIndex, storageKey]);

  function pickCard(index: number) {
    if (!isReady || hasPicked || !expiresAt) return;

    setSelectedIndex(index);
    localStorage.setItem(
      storageKey,
      JSON.stringify({ expiresAt, jackpotIndex, selectedIndex: index, rewardClaimed: false }),
    );
  }

  const timeLeft = Math.max(0, (expiresAt ?? now) - now);
  const hoursLeft = Math.floor(timeLeft / (60 * 60 * 1000));
  const minutesLeft = Math.floor((timeLeft % (60 * 60 * 1000)) / (60 * 1000));

  return (
    <section
      className={`${styles.game} dpmn-card-playful card-2`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      aria-labelledby="daily-card-flip-title"
    >
      <div className={styles.headingRow}>
        <div>
          <p className={styles.kicker}>One pick every day</p>
          <h2 id="daily-card-flip-title">Daily Card Flip</h2>
          <p className={styles.instructions}>Choose one card. One of them is hiding today&apos;s jackpot!</p>
          <p className={styles.resetTime}>{hoursLeft} hours, {minutesLeft} minutes</p>
        </div>
      </div>

      <div className={styles.cards}>
        {CARD_LABELS.map((label, index) => {
          const isSelected = selectedIndex === index;
          const isJackpot = index === jackpotIndex;
          const isRevealed = hasPicked;

          return (
            <button
              className={`${styles.card} ${isRevealed ? styles.flipped : ""} ${isSelected ? styles.selected : ""}`}
              type="button"
              key={label}
              onClick={() => pickCard(index)}
              disabled={!isReady || hasPicked}
              aria-label={hasPicked ? `${label}: ${isJackpot ? "Jackpot" : "Not the jackpot"}` : `Pick ${label}`}
            >
              <span className={styles.cardInner}>
                <span className={styles.cardBack}>
                  <span className={styles.question}>?</span>
                  <strong>{label}</strong>
                  <small>Tap to flip</small>
                </span>
                <span className={`${styles.cardFront} ${isJackpot ? styles.jackpot : styles.emptyCard}`}>
                  <span className={styles.rewardIcon}>{isJackpot ? "★" : "✦"}</span>
                  <strong>{isJackpot ? "JACKPOT!" : "So close!"}</strong>
                  <small>{isJackpot ? "+500 Dopums" : "Try again tomorrow"}</small>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className={styles.result} aria-live="polite">
        {!isReady && "Syncing with today’s Scavenger Hunt timer…"}
        {isReady && !hasPicked && "Your daily pick is ready."}
        {hasPicked && wonJackpot && isClaimingReward && "You found the jackpot! Adding 500 Dopums…"}
        {hasPicked && wonJackpot && rewardClaimed && "You found the jackpot! 500 Dopums were added to your balance."}
        {hasPicked && wonJackpot && rewardError && rewardError}
        {hasPicked && !wonJackpot && "No jackpot this time. Come back tomorrow for another pick!"}
      </div>
    </section>
  );
}
