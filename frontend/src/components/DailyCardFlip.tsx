import { useEffect, useState } from "react";
import { getCardFlipStatus, playCardFlip, type CardFlipStatus } from "../api/cardFlip";
import { publishDopumBalance } from "../lib/dopumEvents";
import styles from "./DailyCardFlip.module.css";

const CARD_LABELS = ["Lucky Spark", "Mystery Bolt", "Golden Star"];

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
        <span>?</span><span>?</span><span>?</span>
      </span>
      <span className={styles.previewContent}>
        <strong>Daily Card Flip</strong>
        <small>Pick one of three cards to find today&apos;s jackpot</small>
        <span className={styles.playButton}>Play today&apos;s game</span>
      </span>
    </button>
  );
}

export function DailyCardFlip({ onMouseEnter, onMouseLeave }: DailyCardFlipHoverProps) {
  const [game, setGame] = useState<CardFlipStatus | null>(null);
  const [now, setNow] = useState(Date.now());
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    void getCardFlipStatus()
      .then((status) => {
        if (!cancelled) setGame(status);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError instanceof Error ? requestError.message : "Could not load Daily Card Flip.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  async function pickCard(index: number) {
    if (!game || game.completed || isPlaying) return;
    setIsPlaying(true);
    setError("");
    try {
      const result = await playCardFlip(index);
      setGame(result);
      if (result.currencyBalance !== undefined) publishDopumBalance(result.currencyBalance);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not submit your card choice.");
    } finally {
      setIsPlaying(false);
    }
  }

  const expiresAt = game ? new Date(game.expiresAt).getTime() : now;
  const timeLeft = Math.max(0, expiresAt - now);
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
          {game && <p className={styles.resetTime}>{hoursLeft} hours, {minutesLeft} minutes</p>}
        </div>
      </div>

      <div className={styles.cards}>
        {CARD_LABELS.map((label, index) => {
          const isSelected = game?.selectedIndex === index;
          const isJackpot = game?.jackpotIndex === index;
          const isRevealed = game?.completed === true;
          return (
            <button
              className={`${styles.card} ${isRevealed ? styles.flipped : ""} ${isSelected ? styles.selected : ""}`}
              type="button"
              key={label}
              onClick={() => void pickCard(index)}
              disabled={isLoading || isPlaying || !game || game.completed || timeLeft === 0}
              aria-label={isRevealed ? `${label}: ${isJackpot ? "Jackpot" : "Not the jackpot"}` : `Pick ${label}`}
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
                  <small>{isJackpot ? `+${game?.rewardDopum ?? 0} Dopums` : "Try again tomorrow"}</small>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className={styles.result} aria-live="polite">
        {isLoading && "Loading today’s game…"}
        {!isLoading && error && error}
        {!isLoading && !error && game && !game.completed && "Your daily pick is ready."}
        {game?.completed && game.won && `You found the jackpot! ${game.awardedDopum} Dopums were added to your balance.`}
        {game?.completed && !game.won && "No jackpot this time. Come back tomorrow for another pick!"}
      </div>
    </section>
  );
}
