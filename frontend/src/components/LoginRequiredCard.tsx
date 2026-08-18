import { Link, useLocation } from "react-router-dom";
import { buildLoginPath } from "../lib/authRedirect";
import styles from "./LoginRequiredCard.module.css";

type LoginRequiredCardProps = {
  title: string;
  description: string;
};

export function LoginRequiredCard({
  title,
  description,
}: LoginRequiredCardProps) {
  const location = useLocation();

  return (
    <section className={`${styles.accessMessage} dpmn-card dpmn-card-multicolor dpmn-card-padded dpmn-card-playful`}>
      <h1 className={`${styles.title} dpmn-section-title`}>{title}</h1>
      <p className={`${styles.description} dpmn-supporting-text`}>{description}</p>

      <Link to={buildLoginPath(location.pathname, location.search)} className="dpmn-button dpmn-button-primary">Log in</Link>
    </section>
  );
}