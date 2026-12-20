import { RiStarSLine, RiStarSFill, RiStarHalfSFill } from "react-icons/ri";
import "./StarRating.css";
import { useState } from "react";

const HALF_STAR = 0.5;

const StarWrapper = ({ children, starRating, selectRating, modifiable }) => {
  return (
    <div>
      <div className="star-container">
        <div
          className="left-selector"
          style={modifiable ? {} : { cursor: "default" }}
          onClick={() => {
            if (!modifiable) return;
            selectRating(starRating - HALF_STAR);
          }}
        />
        <div
          className="right-selector"
          style={modifiable ? {} : { cursor: "default" }}
          onClick={() => {
            if (!modifiable) return;
            selectRating(starRating);
          }}
        />
        {children}
      </div>
    </div>
  );
};

export default function StarRating({
  onChange = () => {},
  initialRating = null,
  style,
  modifiable = true,
}) {
  const [selectedRating, setSelectedRating] = useState(initialRating);

  const selectRating = (rating) => {
    setSelectedRating(rating);
    onChange(rating);
  };

  const isFull = (starRating) =>
    selectedRating !== null && selectedRating >= starRating;
  const isHalf = (starRating) =>
    selectedRating !== null && selectedRating === starRating - HALF_STAR;

  return (
    <div className="rating-container" style={style}>
      {[1, 2, 3, 4, 5].map((s) => {
        return (
          <StarWrapper
            starRating={s}
            selectRating={selectRating}
            modifiable={modifiable}
          >
            {isFull(s) ? (
              <RiStarSFill className="star" />
            ) : isHalf(s) ? (
              <RiStarHalfSFill className="star" />
            ) : (
              <RiStarSLine className="star" />
            )}
          </StarWrapper>
        );
      })}
    </div>
  );
}
