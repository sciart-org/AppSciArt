import { IoChevronBack, IoChevronForward } from "react-icons/io5";

export default function CarouselContainer({
  children,
  small,
  animating,
  handleSlide,
  showButtons,
  style,
}) {
  return (
    <div
      className={small ? "carousel-container small" : "carousel-container"}
      style={style}
    >
      <div
        className={
          animating
            ? small
              ? "carousel animating " + animating + " small"
              : "carousel animating " + animating
            : small
              ? "carousel small"
              : "carousel"
        }
      >
        {children}
      </div>
      {showButtons && (
        <>
          <button
            type="button"
            className={
              small ? "carousel-button left small" : "carousel-button left"
            }
            aria-label="Previous"
            onClick={() => handleSlide("left")}
          >
            <IoChevronBack aria-hidden="true" />
          </button>
          <button
            type="button"
            className={
              small ? "carousel-button right small" : "carousel-button right"
            }
            aria-label="Next"
            onClick={() => handleSlide("right")}
          >
            <IoChevronForward aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
