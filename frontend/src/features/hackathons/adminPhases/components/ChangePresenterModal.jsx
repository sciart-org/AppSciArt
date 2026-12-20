import Button from "../../../../components/ui/Button";
import Modal from "../../../../components/ui/Modal";

export default function ChangePresenterModal({
  openCondition,
  itemName,
  itemNumber,
  onChange,
  onCancel,
}) {
  const itemNameLower = itemName.toLowerCase();
  return (
    <Modal openCondition={openCondition}>
      <h3>Change presenting {itemNameLower}</h3>
      <p>
        {itemName} {itemNumber} will be set as the presenting {itemNameLower}.
      </p>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "1rem",
        }}
      >
        <Button onClick={onChange} variant="primary">
          Confirm
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </Modal>
  );
}
