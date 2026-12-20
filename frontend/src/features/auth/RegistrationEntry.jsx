import { useState } from "react";
import Button from "../../components/ui/Button";
import NextHackathon from "../../components/domain/NextHackathon";
import { IoChevronBack } from "react-icons/io5";
import CompleteRegistration from "./CompleteRegistration";
import Register from "./Register";
import { RegistrationContext } from "./context/RegistrationContext";
import "./auth.css";
import { scrollToTop } from "../../utils/commonUtils";

export default function RegistrationEntry(props) {
  const { isCompleting, refreshSession, justRegistered, setJustRegistered } =
    props;
  const [maybeLater, setMaybeLater] = useState(false);

  if (justRegistered && maybeLater) {
    scrollToTop(0);
    return (
      <div className="registration-success">
        <h1>You registered successfully</h1>
        <h2>What now?</h2>
        <div className="registration-options">
          <div className="registration-option">
            <h3>Looking for past examples?</h3>
            <Button to={"/editions"}>Our editions</Button>
          </div>
          <div className="registration-option">
            <h3>Need more information?</h3>
            <Button to={"/about-the-hackathon"}>Our format</Button>
          </div>
        </div>
        <div className="registration-actions">
          <button className="text-button" onClick={() => setMaybeLater(false)}>
            <IoChevronBack /> Join a hackathon
          </button>
          <button
            className="text-button"
            onClick={() => (window.location.href = "/")}
          >
            Home
          </button>
        </div>
      </div>
    );
  }

  if (justRegistered) {
    return (
      <div className="registration-success">
        <h1>You registered successfully</h1>
        <h2>Join one of our next hackathons!</h2>
        <NextHackathon />
        <div className="registration-actions">
          <Button to={"/hackathons"}>See our hackathons</Button>
          <Button to={"/about-the-hackathon"}>What is a hackathon?</Button>
        </div>
        <button className="text-button" onClick={() => setMaybeLater(true)}>
          Maybe later
        </button>
      </div>
    );
  }

  return (
    <RegistrationContext value={{ refreshSession, setJustRegistered }}>
      {isCompleting ? <CompleteRegistration /> : <Register />}
    </RegistrationContext>
  );
}
