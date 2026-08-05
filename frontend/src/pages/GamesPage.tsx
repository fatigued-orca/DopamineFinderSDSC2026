import styles from "./GamesPage.module.css";
import { Navbar } from "../components/Navbar";
import { ScavengerHunt } from "../components/ScavengerHunt";
import { BackgroundStickers } from "../components/BackgroundStickers";
import { useCurrentUser } from "../hooks/useCurrentUser";

export function GamesPage (){
  const { user, isLoading } = useCurrentUser();
  
  if (isLoading) {
    return (
      <div>
        <BackgroundStickers isDark={false}>
          <Navbar activeItem="Games" />
          <main className={styles.main}>
            <h1 className="dpmn-page-title" style={{ paddingBottom: '30px' }}>Loading...</h1>
          </main>
        </BackgroundStickers>
      </div>
    );
  }

  if (!user) {
    return (
      <div>
        <BackgroundStickers isDark={false}>
          <Navbar activeItem="Games" />
          <main className={styles.main} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
            <h1 className="dpmn-page-title" style={{ paddingBottom: '30px' }}>Log in to play games!</h1>
          </main>
        </BackgroundStickers>
      </div>
    );
  }

  return (
    <div>
      <BackgroundStickers isDark={false}>
        <Navbar activeItem="Games" />
        <main className={styles.main}>
          <h1 className="dpmn-page-title" style={{ paddingBottom: '30px' }}>Games and Challenges</h1>
          <div className={styles.gamesContainer}>
            <ScavengerHunt />
          </div>
        </main>
      </BackgroundStickers>
    </div>
  );
}
