import { FaInstagram, FaFacebook, FaLink } from "react-icons/fa6";
import styles from "./SocialNetworks.module.css";

const SOCIAL_LINKS = [
  {
    label: "ASTER+S on Instagram",
    url: "https://www.instagram.com/asterproyecto",
    Icon: FaInstagram,
  },
  {
    label: "ASTER+S on Facebook",
    url: "https://www.facebook.com/Proyecto-ASTER-109935918470222",
    Icon: FaFacebook,
  },
  {
    label: "ASTER+S editions website",
    url: "https://aster.us.es/alleditions/",
    Icon: FaLink,
  },
];

export default function SocialNetworks({ className }) {
  return (
    <div
      className={[styles.socialNetworks, className].filter(Boolean).join(" ")}
    >
      {SOCIAL_LINKS.map(({ label, url, Icon }) => (
        <a
          key={url}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
        >
          <Icon aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}
