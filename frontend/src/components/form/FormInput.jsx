import "./form.css";
import { toCamelCase } from "../../utils/commonUtils";
import ImageRenderer from "../ui/ImageRenderer";
import { PiEyeClosedBold, PiEyeBold } from "react-icons/pi";
import { useId, useState } from "react";

const InputComponent = ({
  name,
  type,
  placeholder,
  value,
  multiline,
  min,
  max,
  style,
  ...props
}) => {
  const [visible, setVisible] = useState(false);

  if (multiline) {
    return (
      <textarea
        type={type}
        name={toCamelCase(name)}
        placeholder={placeholder ?? name + "..."}
        value={value}
        minLength={min ?? undefined}
        maxLength={max ?? undefined}
        style={{ resize: "vertical", ...style }}
        {...props}
      />
    );
  }

  if (type === "image") {
    return (
      <div className="image-picker" style={style}>
        <label className="image-picker__button">
          {value instanceof File ? "Change file" : "Choose file"}
          <input
            type="file"
            name={toCamelCase(name)}
            accept="image/*"
            className="visually-hidden"
            {...props}
          />
        </label>

        {value && (
          <ImageRenderer image={value} style={{ width: "20rem", margin: 10 }} />
        )}
      </div>
    );
  }

  if (type === "checkbox") {
    return (
      <div className="checkbox-container" style={style}>
        <input
          type={type}
          name={toCamelCase(name)}
          placeholder={placeholder ?? name + "..."}
          checked={!!value}
          min={min ?? undefined}
          max={max ?? undefined}
          style={style}
          {...props}
        />
      </div>
    );
  }

  if (type === "password") {
    return (
      <div className="password-input-wrapper">
        <input
          type={visible ? "text" : "password"}
          name={toCamelCase(name)}
          placeholder={placeholder ?? name + "..."}
          value={value}
          min={min ?? undefined}
          max={max ?? undefined}
          style={style}
          {...props}
        />
        <button
          type="button"
          className="password-toggle-btn"
          onClick={() => setVisible((v) => !v)}
          tabIndex={-1}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <PiEyeClosedBold size={18} /> : <PiEyeBold size={18} />}
        </button>
      </div>
    );
  }

  return (
    <input
      type={type}
      name={toCamelCase(name)}
      placeholder={placeholder ?? name + "..."}
      value={value}
      min={min ?? undefined}
      max={max ?? undefined}
      style={style}
      {...props}
    />
  );
};

export default function FormInput(props) {
  const { name, required, style, id } = props;
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="form-field" style={style}>
      <label className="form-field__label" htmlFor={inputId}>
        {name}
        {required && (
          <span className="form-field__required" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <InputComponent {...props} id={inputId} />
    </div>
  );
}
