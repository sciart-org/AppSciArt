import { useState } from "react";
import Button from "../../../components/ui/Button";
import useFetcher from "../../../utils/useFetcher";
import { showSuccessMessage } from "../../../components/ui/Message";
import styles from "./QuickRegisterBar.module.css";

export default function QuickRegisterBar() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState(null);
  const { fetcher } = useFetcher(error, setError);

  const handleInputChange = (e) => {
    setEmail(e.target.value);
  };

  const handleSubmit = () => {
    if (email === "") {
      setError("Please, provide an email address");
      return;
    }

    fetcher({
      url: "register?method=quick",
      method: "POST",
      body: { email },
      onSuccess: () => {
        setEmail("");
        showSuccessMessage(
          "Thank you for registering! Check your inbox for the next steps.",
        );
      },
    });
  };

  return (
    <div>
      <h2>
        Do you want to participate and create science-inspired art,
        collaborating with minds from diverse disciplines to bring innovative
        ideas to life?
      </h2>
      <div className={styles.bar}>
        <input
          aria-label="Email"
          placeholder="Enter your email here..."
          type={"email"}
          className={styles.email}
          value={email}
          onChange={handleInputChange}
        />
        <Button variant="primary" onClick={handleSubmit}>
          Join now!
        </Button>
      </div>
    </div>
  );
}
