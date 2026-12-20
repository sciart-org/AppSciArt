import Button from "../../../../components/ui/Button";
import Modal from "../../../../components/ui/Modal";

export default function MoveParticipantModal({
  changingParticipant,
  onConfirm,
  onCancel,
  changingSeedTitle,
  aggregationName,
  aggregationNumber,
}) {
  const lowerCaseName = aggregationName.toLowerCase();

  return (
    <Modal openCondition={!!changingParticipant}>
      <h3 style={{ textAlign: "center" }}>Are you sure?</h3>
      <p>
        {`${changingParticipant?.participant?.userProfile?.name} ${changingParticipant?.participant?.userProfile?.surname} `}
        is already in a {lowerCaseName}.
        {changingParticipant?.seedId
          ? " Do you want to move them to:"
          : ` Do you want to remove them from their current ${lowerCaseName}?`}
      </p>
      {changingParticipant?.seedId && (
        <p>
          {`${aggregationName} ${aggregationNumber} — ${changingSeedTitle}?`}
        </p>
      )}
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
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
