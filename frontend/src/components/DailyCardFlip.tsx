import { useEffect, useState } from "react";
import { request } from "../api/client";
import styles from "./DailyCardFlip.module.css";

const CARD_LABELS = ["Lucky Spark", "Mystery Bolt", "Golden Star"];
const STORAGE_KEY = "dpmn-daily-card-flip";
const DAY_IN_MS = 24 * 60 * 60 * 1000;

interface SavedDailyGame {
  expiresAt: number;
  jackpotIndex: number;
  selectedIndex: number | null;
}

export function DailyCardFlipPreview({ onPlay }: { onPlay: () => void }) {
  return (
    <button className={styles.preview} type="button" onClick={onPlay} aria-label="Play Daily Card Flip">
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

export function DailyCardFlip({ onClose }: { onClose?: () => void }) {
  const [jackpotIndex, setJackpotIndex] = useState(() => Math.floor(Math.random() * CARD_LABELS.length));
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [isReady, setIsReady] = useState(false);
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
        saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as SavedDailyGame | null;
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }

      const currentTime = Date.now();
      let nextReset = serverResetAt ?? (saved && saved.expiresAt > currentTime ? saved.expiresAt : currentTime + DAY_IN_MS);
      while (nextReset <= currentTime) nextReset += DAY_IN_MS;

      if (cancelled) return;

      if (saved && saved.expiresAt === nextReset) {
        setJackpotIndex(saved.jackpotIndex);
        setSelectedIndex(saved.selectedIndex);
      } else {
        const nextJackpot = Math.floor(Math.random() * CARD_LABELS.length);
        setJackpotIndex(nextJackpot);
        setSelectedIndex(null);
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ expiresAt: nextReset, jackpotIndex: nextJackpot, selectedIndex: null }),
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
  }, []);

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
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ expiresAt: nextReset, jackpotIndex: nextJackpot, selectedIndex: null }),
        );
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [expiresAt]);

  function pickCard(index: number) {
    if (!isReady || hasPicked || !expiresAt) return;

    setSelectedIndex(index);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ expiresAt, jackpotIndex, selectedIndex: index }),
    );
  }

  const timeLeft = Math.max(0, (expiresAt ?? now) - now);
  const hoursLeft = Math.floor(timeLeft / (60 * 60 * 1000));
  const minutesLeft = Math.floor((timeLeft % (60 * 60 * 1000)) / (60 * 1000));

  return (
    <section className={styles.game} aria-labelledby="daily-card-flip-title">
      <div className={styles.headingRow}>
        <div>
          <p className={styles.kicker}>One pick every day</p>
          <h2 id="daily-card-flip-title">Daily Card Flip</h2>
          <p className={styles.instructions}>Choose one card. One of them is hiding today&apos;s jackpot!</p>
          <p className={styles.resetTime}>Resets with Scavenger Hunt in {hoursLeft} hours, {minutesLeft} minutes</p>
        </div>

        <div className={styles.decorativeStats} aria-label="Decorative reward preview">
          <span><CoinIcon /> 1,250</span>
          <span><SparkIcon /> 340 XP</span>
        </div>
      </div>

      {onClose && (
        <button type="button" className={styles.closeButton} onClick={onClose}>Back to game list</button>
      )}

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
                  <small>{isJackpot ? "+500 currency · +100 XP" : "Try again tomorrow"}</small>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className={styles.result} aria-live="polite">
        {!isReady && "Syncing with today’s Scavenger Hunt timer…"}
        {isReady && !hasPicked && "Your daily pick is ready."}
        {hasPicked && wonJackpot && "You found the jackpot! Rewards are decorative for now."}
        {hasPicked && !wonJackpot && "No jackpot this time. Come back tomorrow for another pick!"}
      </div>
    </section>
  );
}

function CoinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M14.5 8.5c-.6-.6-1.4-1-2.5-1-1.4 0-2.5.7-2.5 1.8 0 2.8 5 1.2 5 4.1 0 1.2-1.1 2.1-2.7 2.1-1.1 0-2.1-.4-2.8-1.1M12 5.5v13" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m12 2 2.2 6.4L21 10l-5 4.2.7 6.8-4.7-3.6L7.3 21l.7-6.8L3 10l6.8-1.6L12 2Z" />
    </svg>
  );
}
