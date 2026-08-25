import { useEffect, useState } from 'react';
import styles from "./GamesPage.module.css";
import { Navbar } from "../components/Navbar";
import { ScavengerHunt } from "../components/ScavengerHunt";
import { BackgroundStickers } from "../components/BackgroundStickers";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { LoginRequiredCard } from "../components/LoginRequiredCard";
import { DPMNcoloring } from "../lib/dpmncoloring";
import { DailyCardFlip, DailyCardFlipPreview } from "../components/DailyCardFlip";
import { getCardFlipStatus } from "../api/cardFlip";

export function GamesPage (){
  const { user, isLoading } = useCurrentUser();
  const [hoveredCardColor, setHoveredCardColor] = useState<string | null>(null);
  const [isDailyCardFlipOpen, setIsDailyCardFlipOpen] = useState(false);

  useEffect(() => {
    if (!user) return;

    let cancelled = false;
    void getCardFlipStatus()
      .then((status) => {
        if (!cancelled && status.completed) setIsDailyCardFlipOpen(true);
      })
      .catch(() => {
        // The game component will show request errors after the user opens it.
      });

    return () => {
      cancelled = true;
    };
  }, [user]);
  
  if (isLoading) {
    return (
      <div className={styles.page}>
        <BackgroundStickers isDark={false} showSky>
          <Navbar activeItem="Games" />
          <main className={`${styles.main} dpmn-section`}>
            <h1 className="dpmn-page-title" style={{ paddingBottom: '30px' }}>Loading...</h1>
          </main>
        </BackgroundStickers>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={styles.page}>
        <BackgroundStickers isDark={false} showSky>
          <Navbar activeItem="Games" />
          <main className={`${styles.main} dpmn-section`}>
            <LoginRequiredCard
              title="Log in to play games"
              description="Daily games, scavenger hunts, and your rewards are connected to your account."
            />
          </main>
        </BackgroundStickers>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <BackgroundStickers isDark={false} showSky hoverColor={hoveredCardColor}>
        <Navbar activeItem="Games" />
        <main className={`${styles.main} dpmn-section`}>
          <h1 className="dpmn-page-title" style={{ paddingBottom: '30px' }}>Games and Challenges</h1>
          <div className={styles.gamesContainer}>
            <ScavengerHunt 
              onMouseEnter={() => setHoveredCardColor(DPMNcoloring.pink)}
              onMouseLeave={() => setHoveredCardColor(null)}
            />
            {isDailyCardFlipOpen ? (
              <DailyCardFlip
                onMouseEnter={() => setHoveredCardColor(DPMNcoloring.violet)}
                onMouseLeave={() => setHoveredCardColor(null)}
              />
            ) : (
              <DailyCardFlipPreview
                onPlay={() => setIsDailyCardFlipOpen(true)}
                onMouseEnter={() => setHoveredCardColor(DPMNcoloring.violet)}
                onMouseLeave={() => setHoveredCardColor(null)}
              />
            )}
          </div>
        </main>
      </BackgroundStickers>
    </div>
  );
}
