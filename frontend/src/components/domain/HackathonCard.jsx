import tokenService from "../../utils/token.service.js";
import Button from "../ui/Button";
import "../ui/Card.css";
import ImageRenderer from "../ui/ImageRenderer";
import AdminEditButton from "./AdminEditButton";
import { formatReadableDate, parseEnumValue } from "../../utils/commonUtils";
import logoFlowerBlack from "../../assets/logoFlowerBlack.png";
import TextLink from "../ui/TextLink";

function JoinAction({ hackathon, hideButton, isSignedIn }) {
  if (hackathon?.isEnrolled) {
    return (
      <p className="card__text">You are already enrolled to this hackathon!</p>
    );
  }

  if (hideButton) return null;

  return (
    <>
      <Button
        to={`/hackathons/${hackathon.id}/join`}
        disabled={!isSignedIn}
        variant="primary"
      >
        Join this hackathon!
      </Button>
      {!isSignedIn && <TextLink to={"/signin"}>Log in to join</TextLink>}
    </>
  );
}

export default function HackathonCard({
  hackathon,
  hideButton,
  forceNotStaff = false,
  style,
}) {
  const isSignedIn = Boolean(tokenService.getLocalAccessToken());
  const isStaff = !forceNotStaff && tokenService.getIsStaff();

  if (!hackathon) return null;

  return (
    <article className="card" style={style}>
      <div className="card__media">
        <ImageRenderer
          image={hackathon?.logo}
          placeholder={logoFlowerBlack}
          width={"12rem"}
        />
      </div>
      <div className="card__body">
        <p className="card__label">When?</p>
        <p className="card__text">
          {formatReadableDate(hackathon?.startDate)}
          {" - "}
          {formatReadableDate(hackathon?.endDate)}
        </p>
        <p className="card__label">Where?</p>
        <p className="card__text">{parseEnumValue(hackathon?.type)}</p>
        <p className="card__text">{hackathon?.location}</p>
        <p className="card__text justified-text">
          {hackathon?.shortDescription}
        </p>
        <div className="card__actions">
          {isStaff && (
            <AdminEditButton entityName="hackathons" entity={hackathon} />
          )}
          <JoinAction
            hackathon={hackathon}
            hideButton={hideButton}
            isSignedIn={isSignedIn}
          />
        </div>
      </div>
    </article>
  );
}
