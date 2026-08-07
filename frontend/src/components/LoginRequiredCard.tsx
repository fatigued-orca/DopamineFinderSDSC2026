import { Link } from "react-router-dom";
import styles from "./LoginRequiredCard.module.css";

type LoginRequiredCardProps = {
  title: string;
  description: string;
};

export function LoginRequiredCard({
  title,
  description,
}: LoginRequiredCardProps) {
  return (
    <section className={`${styles.accessMessage} dpmn-card dpmn-card-multicolor dpmn-card-padded dpmn-card-playful`}>
      <h1 className={`${styles.title} dpmn-section-title`}>{title}</h1>
      <p className={`${styles.description} dpmn-supporting-text`}>{description}</p>

      <Link to="/login" className="dpmn-button dpmn-button-primary">Log in</Link>
    </section>
  );
}