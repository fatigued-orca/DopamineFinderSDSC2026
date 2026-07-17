import { Navbar } from './components/Navbar';
import styles from './LandingPage.module.css';

export default function LandingPage() {
  return (
    <div className={styles.pageWrapper}>
      <div className={styles.contentWrapper}>
        <Navbar activeItem="Home" />
        <main className={styles.emptyHome} aria-label="Home page placeholder" />
      </div>
    </div>
  );
}
