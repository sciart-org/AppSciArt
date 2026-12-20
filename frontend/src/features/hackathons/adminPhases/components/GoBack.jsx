import TextLink from "../../../../components/ui/TextLink";

export default function GoBack({ onClick }) {
  return (
    <div style={{ position: "relative", height: 0, width: "10rem" }}>
      <TextLink
        style={{ position: "absolute", top: "-2rem", left: "1rem" }}
        onClick={onClick}
      >
        {"<"} Go back
      </TextLink>
    </div>
  );
}
