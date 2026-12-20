import { Link, useNavigate } from "react-router";
import styles from "./Button.module.css";

const VARIANT_CLASSES = {
  primary: styles.primary,
  secondary: styles.secondary,
  ghost: styles.ghost,
  danger: styles.danger,
};

const SIZE_CLASSES = {
  md: "",
  sm: styles.small,
};

export default function Button({
  variant = "secondary",
  size = "md",
  to,
  onClick,
  type,
  pressed,
  disabled,
  className,
  style,
  children,
}) {
  const navigate = useNavigate();

  const classNames = [
    styles.button,
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const isNavigationLink = typeof to === "string" && !onClick && !disabled;

  if (isNavigationLink) {
    return (
      <Link to={to} className={classNames} style={style}>
        {children}
      </Link>
    );
  }

  const handleClick = () => {
    if (onClick) {
      onClick();
      return;
    }
    if (to !== undefined) {
      navigate(to);
    }
  };

  return (
    <button
      type={type}
      className={classNames}
      style={style}
      disabled={disabled}
      aria-pressed={pressed}
      onClick={handleClick}
    >
      {children}
    </button>
  );
}
