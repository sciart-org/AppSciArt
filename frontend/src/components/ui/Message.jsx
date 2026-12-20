import { useEffect, useRef } from "react";
import { Bounce, Slide, ToastContainer, toast } from "react-toastify";
import { MESSAGE_LAYER_ID } from "./messageLayer";
import styles from "./Message.module.css";

function Message() {
  const messageLayerRef = useRef(null);

  useEffect(() => {
    messageLayerRef.current?.showPopover();
  }, []);

  return (
    <div
      id={MESSAGE_LAYER_ID}
      ref={messageLayerRef}
      popover="manual"
      className={styles.messageLayer}
    >
      <ToastContainer
        position="top-center"
        autoClose={5000}
        hideProgressBar
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
        transition={Bounce}
      />
    </div>
  );
}

function showErrorMessage(errorMessage, setErrorMessage) {
  toast.error(errorMessage, {
    position: "top-center",
    autoClose: 5000,
    hideProgressBar: true,
    closeOnClick: false,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    theme: "colored",
    transition: Slide,
    onClose: () => setErrorMessage(null),
  });
}

function showSuccessMessage(message, setMessage = () => {}) {
  toast.success(message, {
    position: "top-center",
    autoClose: 5000,
    hideProgressBar: true,
    closeOnClick: false,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    theme: "colored",
    transition: Slide,
    onClose: () => setMessage(null),
  });
}

export { Message, showErrorMessage, showSuccessMessage };
