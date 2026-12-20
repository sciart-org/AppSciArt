import Button from "../../../../components/ui/Button";
import Modal from "../../../../components/ui/Modal";

export default function ConfirmPhaseChangeModal({
  openCondition,
  onConfirm,
  onCancel,
  children,
}) {
  return (
    <Modal openCondition={openCondition}>
      <h3 style={{ textAlign: "center" }}>
        Are you sure you want to continue to the next phase?
      </h3>
      {children ?? (
        <p>All participants will be redirected to the next phase.</p>
      )}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "1rem",
        }}
      >
        <Button onClick={onConfirm} variant="primary">
          Confirm
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </Modal>
  );
}
