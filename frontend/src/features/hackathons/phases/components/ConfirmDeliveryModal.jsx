import Button from "../../../../components/ui/Button";
import Modal from "../../../../components/ui/Modal";

export default function ConfirmDeliveryModal({
  openCondition,
  itemToSubmit,
  onDeliver,
  onCancel,
  children = undefined,
}) {
  const itemLowerCase = itemToSubmit.toLowerCase();
  return (
    <Modal openCondition={openCondition}>
      <h3>Submit {itemLowerCase}</h3>
      <p>
        Are you sure you want to submit your {itemLowerCase}? {"\n"} This cannot
        be undone
      </p>
      {children}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "1rem",
        }}
      >
        <Button onClick={onDeliver} variant="primary">
          Submit
        </Button>
        <Button onClick={onCancel}>Cancel</Button>
      </div>
    </Modal>
  );
}
