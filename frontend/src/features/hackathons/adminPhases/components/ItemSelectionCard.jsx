import Button from "../../../../components/ui/Button";

export default function ItemSelectionCard({
  itemName,
  itemTitle,
  itemNumber,
  presentingItem,
  viewingItem,
  onView = () => {},
  onChangePresenting = () => {},
  canChangePresenting = false,
}) {
  const isPresenting = presentingItem === itemNumber;
  const isViewing = viewingItem === itemNumber;

  return (
    <div
      key={itemNumber}
      onClick={onView}
      style={{
        padding: "0.5rem 1rem",
        cursor: "pointer",
        backgroundColor: isViewing ? "#f0f0f0" : "transparent",
        borderLeft: isPresenting ? "3px solid black" : "3px solid transparent",
        marginBottom: "0.25rem",
      }}
    >
      <p
        style={{
          margin: 0,
          fontWeight: isPresenting
            ? "var(--font-weight-bold)"
            : "var(--font-weight-regular)",
        }}
      >
        {itemName} {itemNumber}
      </p>
      <p className="small-text" style={{ margin: "0 0 0.4rem" }}>
        {itemTitle}
      </p>
      {isPresenting ? (
        <Button variant="primary" size="sm" style={{ cursor: "default" }}>
          ▶ Now presenting
        </Button>
      ) : (
        <>
          {canChangePresenting && (
            <Button onClick={onChangePresenting} size="sm">
              Set as presenting
            </Button>
          )}
        </>
      )}
    </div>
  );
}
