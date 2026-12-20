import meetSvg from "../../../assets/meet.svg";
import Button from "../../../components/ui/Button";
import { HackathonContext } from "../../hackathons/components/HackathonContext";
import { useContext } from "react";
import "./Meet.css";

export default function Meet({ style, children }) {
  const { hackathon } = useContext(HackathonContext);

  if (!hackathon.meetLink) return null;

  return (
    <>
      <Button
        className="meet-button"
        onClick={() => window.open(hackathon.meetLink, "_blank")}
        style={style}
      >
        <img src={meetSvg} className="meet-button__icon" alt="Google Meet" />
        {children ?? <span>Join with Google Meet</span>}
      </Button>
    </>
  );
}
