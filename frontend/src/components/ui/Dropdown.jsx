import { useCallback, useRef, useState } from "react";
import { IoChevronDown } from "react-icons/io5";
import { useDropdown } from "../../utils/useDropdown";
import styles from "./Dropdown.module.css";

export default function Dropdown({ children, title }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const close = useCallback(() => setIsOpen(false), []);
  useDropdown(dropdownRef, close);

  const closeOnEscape = (event) => {
    if (event.key === "Escape") close();
  };

  return (
    <div
      className={styles.dropdown}
      ref={dropdownRef}
      onKeyDown={closeOnEscape}
    >
      <button
        type="button"
        className={styles.trigger}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
      >
        {title}
        <IoChevronDown className={styles.chevron} aria-hidden="true" />
      </button>
      {isOpen && (
        <div className={styles.menu} onClick={close}>
          {children}
        </div>
      )}
    </div>
  );
}
