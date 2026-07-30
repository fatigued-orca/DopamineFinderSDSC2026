import styles from "./GamesPage.module.css";
import { Navbar } from "../components/Navbar";

export function GamesPage (){
  return (
    <div className={styles.page}>
      <Navbar activeItem="Games" />

      <main className={styles.main}>
        <h1 className={styles.title}>Games</h1>
      </main>
    </div>
  );
}
