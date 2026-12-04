import { useState } from "react";
import AsterButton from "../../components/buttons/AsterButton";
import NextHackathon from "../../components/cards/NextHackathon";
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
            <AsterButton to={"/editions"}>
              <text>Our editions</text>
            </AsterButton>
          </div>
          <div className="registration-option">
            <h3>Need more information?</h3>
            <AsterButton to={"/about-the-hackathon"}>
              <text>Our format</text>
            </AsterButton>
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
          <AsterButton to={"/hackathons"}>
            <text>See our hackathons</text>
          </AsterButton>
          <AsterButton to={"/about-the-hackathon"}>
            <text>What is a hackathon?</text>
          </AsterButton>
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
