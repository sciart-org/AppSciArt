import { useEffect, useRef } from "react";
import useScrollLock from "../../utils/useScrollLock";
import { raiseMessagesAboveModals } from "./messageLayer";
import styles from "./Modal.module.css";

export default function Modal({ openCondition, onClose, children }) {
  const dialogRef = useRef(null);
  useScrollLock(openCondition);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (openCondition && dialog && !dialog.open) {
      dialog.showModal();
      raiseMessagesAboveModals();
    }
  }, [openCondition]);

  const closeOnEscapeOnlyWhenAllowed = (event) => {
    event.preventDefault();
    if (onClose) {
      onClose();
    }
  };

  if (!openCondition) return null;

  return (
    <dialog
      ref={dialogRef}
      className={styles.modal}
      onCancel={closeOnEscapeOnlyWhenAllowed}
    >
      {children}
    </dialog>
  );
}
