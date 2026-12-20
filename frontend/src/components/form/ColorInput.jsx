import { useContext, useId } from "react";
import { FormContext } from "./FormContext";
import { StyleWrapper } from "./EditableFormInput";
import { simulateInputChange } from "../../utils/commonUtils";
import styles from "./ColorInput.module.css";

const HEX_COLOUR_PATTERN = "#[0-9a-fA-F]{6}";
const PICKER_FALLBACK = "#000000";

function ColorSwatch({ colour }) {
  return (
    <span
      className={styles.swatch}
      style={{ backgroundColor: colour }}
      aria-hidden="true"
    />
  );
}

function ReadOnlyColor({ label, value }) {
  return (
    <StyleWrapper>
      <h3>{label}</h3>
      <p className={styles.readOnly}>
        {value ? (
          <>
            <ColorSwatch colour={value} />
            {value}
          </>
        ) : (
          "No colour set"
        )}
      </p>
    </StyleWrapper>
  );
}

export default function ColorInput({ label, name, value }) {
  const { handleInputChange, isEditable } = useContext(FormContext);
  const textInputId = useId();

  if (!isEditable) return <ReadOnlyColor label={label} value={value} />;

  const changeColour = (colour) =>
    simulateInputChange(name, colour, handleInputChange);

  return (
    <StyleWrapper>
      <div className="form-field">
        <label className="form-field__label" htmlFor={textInputId}>
          {label}
        </label>
        <div className={styles.controls}>
          <input
            type="color"
            className={styles.picker}
            value={value || PICKER_FALLBACK}
            aria-label={`${label}: picker`}
            onChange={(e) => changeColour(e.target.value)}
          />
          <input
            id={textInputId}
            type="text"
            className={styles.hex}
            value={value ?? ""}
            placeholder="#rrggbb"
            pattern={HEX_COLOUR_PATTERN}
            title="A hex colour, like #4b1aa0"
            onChange={(e) => changeColour(e.target.value || null)}
          />
          <button
            type="button"
            className={styles.clear}
            disabled={!value}
            onClick={() => changeColour(null)}
          >
            Clear
          </button>
        </div>
      </div>
    </StyleWrapper>
  );
}
