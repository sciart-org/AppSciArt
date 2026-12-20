import tokenService from "../../../utils/token.service.js";
import AdminEditButton from "../../../components/domain/AdminEditButton";
import Button from "../../../components/ui/Button";
import "../../../components/ui/Card.css";
import ImageRenderer from "../../../components/ui/ImageRenderer";
import { parseEnumValue } from "../../../utils/commonUtils";
import logoFlowerBlack from "../../../assets/logoFlowerBlack.png";

export default function EditionCard({ edition, forceNotStaff = false, style }) {
  const isStaff = !forceNotStaff && tokenService.getIsStaff();

  return (
    <article className="card" style={style}>
      <div className="card__media">
        <ImageRenderer
          image={edition?.logo}
          placeholder={logoFlowerBlack}
          width={"12rem"}
        />
      </div>
      <div className="card__body">
        <h2 className="card__title">{edition?.name}</h2>
        <div className="card__meta">
          <span>{edition?.year}</span>
          {isStaff && (
            <span className={`badge badge--${edition?.state?.toLowerCase()}`}>
              {parseEnumValue(edition?.state)}
            </span>
          )}
        </div>
        <p className="card__text justified-text">{edition?.shortDescription}</p>
        <div className="card__actions">
          {isStaff ? (
            <AdminEditButton
              entityName="editions"
              entity={edition}
              variant="primary"
            />
          ) : (
            <Button to={`/editions/${edition?.id}`} variant="primary">
              Know more
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
