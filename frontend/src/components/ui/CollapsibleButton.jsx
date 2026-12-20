export default function CollapsibleButton({
  collapsed,
  toggle = () => {},
  className,
  style,
}) {
  return (
    <span
      className={["small-text", className].filter(Boolean).join(" ")}
      style={{ cursor: "pointer", ...style }}
      onClick={toggle}
    >
      {collapsed ? "▶" : "▼"}
    </span>
  );
}
