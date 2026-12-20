import logoAstersBlack from "../../assets/logoAstersBlack.png";
import SocialNetworks from "./SocialNetworks";
import TextLink from "../ui/TextLink";
import styles from "./AppFooter.module.css";

const PROJECT_CATEGORIES = [
  "Artists",
  "Creations",
  "Resources",
  "Hackathon",
  "Impact",
];

const LEGAL_LINKS = [
  { to: "/legal/privacy", label: "Privacy policy" },
  { to: "/legal/terms", label: "Terms of use" },
  { to: "/legal/accessibility", label: "Accessibility" },
];

export default function AppFooter() {
  return (
    <footer className={styles.footer}>
      <img src={logoAstersBlack} alt="ASTER+S" className={styles.logo} />
      <div>
        <h2 className={styles.title}>The ASTER+S Project</h2>
        <p className={styles.text}>
          This project is led by a dedicated team from Art the Science, a group
          of SciArt researchers and creators in Seville, Spain. As our
          commitment to support the SciArt community, we provide a platform for
          creators working within this emerging genre to share their practice
          with an international audience. The content of our project is divided
          into four main categories:
        </p>
        <ul className={styles.categories}>
          {PROJECT_CATEGORIES.map((category) => (
            <li key={category}>{category}</li>
          ))}
        </ul>
        <nav aria-label="Legal" className={styles.legal}>
          {LEGAL_LINKS.map(({ to, label }) => (
            <TextLink key={to} to={to}>
              {label}
            </TextLink>
          ))}
        </nav>
      </div>
      <SocialNetworks />
    </footer>
  );
}
