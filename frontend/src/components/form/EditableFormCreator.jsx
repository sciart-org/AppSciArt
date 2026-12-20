import SubmitCancelButtons from "./SubmitCancelButtons";
import { FormContext } from "./FormContext";

export default function EditableFormCreator({
  handleSubmit,
  handleInputChange,
  isEditable = true,
  onCancel,
  children,
}) {
  return (
    <FormContext value={{ handleInputChange, isEditable }}>
      <form onSubmit={handleSubmit} className="editable-form-creator">
        <div
          className={
            isEditable
              ? "details-container"
              : "details-container details-container--readonly"
          }
        >
          {children}
        </div>
        {isEditable && <SubmitCancelButtons onCancel={onCancel} />}
      </form>
    </FormContext>
  );
}
