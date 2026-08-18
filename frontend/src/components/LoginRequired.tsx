import { Link } from "react-router-dom";
import { buildLoginPath } from "../lib/authRedirect";
import styles from "./LoginRequired.module.css";

interface LoginRequiredProps {
  title: string;
  description: string;
  redirectTo?: string;
  /** Drops the page-level top margin/border/shadow so this fits flush inside
   *  a card that's already part of another layout (e.g. the landing page). */
  embedded?: boolean;
}

export function LoginRequired({ title, description, redirectTo, embedded }: LoginRequiredProps) {
  const loginPath = redirectTo ? buildLoginPath(redirectTo) : "/login";

  return (
    <section
      className={embedded ? `${styles.card} ${styles.embedded}` : styles.card}
      aria-labelledby="login-required-title"
    >
      <div className={styles.icon} aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </svg>
      </div>
      <h1 id="login-required-title">{title}</h1>
      <p>{description}</p>
      <Link to={loginPath} className={styles.loginLink}>Log in</Link>
    </section>
  );
}
