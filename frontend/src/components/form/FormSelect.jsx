import Select from "react-select";
import CreatableSelect from "react-select/creatable";
import { useId } from "react";
import "./form.css";

const SELECT_STYLES = {
  control: (base, state) => ({
    ...base,
    minHeight: "2.75rem",
    borderRadius: "var(--radius-s)",
    borderColor: state.isFocused ? "var(--color-ink)" : "var(--color-border)",
    boxShadow: state.isFocused ? "0 0 0 2px var(--color-focus)" : "none",
    "&:hover": { borderColor: "var(--color-border-strong)" },
  }),
  placeholder: (base) => ({ ...base, color: "var(--color-text-muted)" }),
  menu: (base) => ({ ...base, zIndex: 20 }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "var(--color-ink)"
      : state.isFocused
        ? "var(--color-surface-muted)"
        : "transparent",
    color: state.isSelected ? "var(--color-surface)" : "var(--color-text)",
  }),
  multiValue: (base) => ({
    ...base,
    backgroundColor: "var(--color-surface-sunken)",
    borderRadius: "var(--radius-s)",
  }),
};

export default function FormSelect({
  name,
  value,
  setValue,
  options,
  required,
  multiple,
  style,
  placeholder,
  clearable = true,
  className,
  creatable = false,
}) {
  const inputId = useId();

  const newOptions = options?.map((o) => ({ value: o, label: o }));

  const newValues =
    value == null
      ? null
      : multiple
        ? value.map((v) => ({ label: v, value: v }))
        : { label: value, value };

  const handleSelectChange = (v) => {
    v === null || v.length === 0
      ? setValue(null)
      : multiple
        ? setValue(v.map((i) => i.value))
        : setValue(v.value);
  };

  const SelectComponent = creatable ? CreatableSelect : Select;

  return (
    <div className="form-field" style={style}>
      {name && (
        <label className="form-field__label" htmlFor={inputId}>
          {name}
          {required && (
            <span className="form-field__required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <SelectComponent
        inputId={inputId}
        styles={SELECT_STYLES}
        className={["multiple-select", className].filter(Boolean).join(" ")}
        value={newValues}
        onChange={handleSelectChange}
        options={newOptions}
        noOptionsMessage={() => null}
        components={
          creatable && !options?.length
            ? { DropdownIndicator: null }
            : undefined
        }
        isMulti={multiple}
        isClearable={clearable}
        clearValue={() => setValue(null)}
        required={required}
        placeholder={placeholder || "Select " + name.toLowerCase() + "..."}
      />
    </div>
  );
}
