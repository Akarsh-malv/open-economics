import { impactFigures, viewCount } from "@/lib/redesign/impact";
import styles from "./hero-views.module.css";

export function HeroViews() {
  return (
    <section
      className={`mission-card ${styles.card}`}
      data-view-counter
      aria-label="Website views"
    >
      <div className={styles.heading}>GLOBAL ENGAGEMENT</div>
      <strong
        className={styles.total}
        data-view-count={impactFigures.lifetimeViews}
      >
        {viewCount}
      </strong>
      <span className={styles.label}>LIFETIME WEBSITE VIEWS</span>
    </section>
  );
}
