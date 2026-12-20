import Button from "../ui/Button";

export default function SubmitCancelButtons({
  submitText = "Submit",
  onCancel,
}) {
  return (
    <div className="button-row">
      <Button type="submit" variant="primary">
        {submitText}
      </Button>
      <Button type="button" onClick={onCancel} to={-1}>
        Cancel
      </Button>
    </div>
  );
}
