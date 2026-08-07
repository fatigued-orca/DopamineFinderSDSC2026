import { Link } from "react-router-dom";
import styles from "./LoginRequiredCard.module.css";

type LoginRequiredCardProps = {
  title: string;
  description: string;
};

export function LoginRequiredCard({ title, description }: LoginRequiredCardProps) {
  return (
    <div className={styles.accessMessage}>
      <h1>{title}</h1>
      <p>{description}</p>

      <Link to="/login" className={` ${styles.loginLink} dpmn-button dpmn-button-violet`}>
        Log in
      </Link>
    </div>
  );
}