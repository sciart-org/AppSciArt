import Button from "../../../components/ui/Button.jsx";
import styles from "./EditionBand.module.css";

export default function EditionBand({ edition }) {
  return (
    <section className={styles.band} aria-labelledby="edition-band-title">
      <div className={styles.content}>
        <div className={styles.dots} aria-hidden="true" />
        <p className={styles.label}>Current edition · {edition.year}</p>
        <h1 id="edition-band-title" className={styles.title}>
          {edition.name}
        </h1>
        <div className={styles.dots} aria-hidden="true" />
        <p className={styles.description}>{edition.shortDescription}</p>
        <Button variant="primary" to={`/editions/${edition.id}`}>
          Discover the edition
        </Button>
      </div>
    </section>
  );
}
