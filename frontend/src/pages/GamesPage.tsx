import styles from "./GamesPage.module.css";
import { Navbar } from "../components/Navbar";
import { ScavengerHunt } from "../components/ScavengerHunt";
import { BackgroundStickers } from "../components/BackgroundStickers";

export function GamesPage (){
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
