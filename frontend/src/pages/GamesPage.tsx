import { useState } from 'react';
import styles from "./GamesPage.module.css";
import { Navbar } from "../components/Navbar";
import { ScavengerHunt } from "../components/ScavengerHunt";
import { BackgroundStickers } from "../components/BackgroundStickers";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { DPMNcoloring } from "../lib/dpmncoloring";
import { DailyCardFlip, DailyCardFlipPreview } from "../components/DailyCardFlip";

export function GamesPage (){
  const { user, isLoading } = useCurrentUser();
  const [hoveredCardColor, setHoveredCardColor] = useState<string | null>(null);
  const [isDailyCardFlipOpen, setIsDailyCardFlipOpen] = useState(false);
  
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
          <main className={styles.main} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
            <h1 className="dpmn-page-title" style={{ paddingBottom: '30px' }}>Log in to play games!</h1>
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
              <DailyCardFlip onClose={() => setIsDailyCardFlipOpen(false)} />
            ) : (
              <DailyCardFlipPreview onPlay={() => setIsDailyCardFlipOpen(true)} />
            )}
          </div>
        </main>
      </BackgroundStickers>
    </div>
  );
}
