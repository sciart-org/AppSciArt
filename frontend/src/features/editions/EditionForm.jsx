import EditableFormCreator from "../../components/form/EditableFormCreator";
import EditableFormInput from "../../components/form/EditableFormInput";
import ColorInput from "../../components/form/ColorInput";

export default function EditionForm({ formData, isEditable = true, ...props }) {
  return (
    <EditableFormCreator isEditable={isEditable} {...props}>
      <div className="input-box-container">
        <EditableFormInput
          name={"Name"}
          type={"text"}
          value={formData.name}
          required={true}
        />
        <EditableFormInput
          name={"Year"}
          type={"number"}
          value={formData.year}
          required={true}
          min={1900}
          max={2200}
          step={1}
        />
      </div>
      <div className="input-box-container">
        <EditableFormInput name={"Logo"} type={"image"} value={formData.logo} />
      </div>
      <div className="input-box-container">
        <ColorInput
          label="Primary colour (cover lettering)"
          name="primaryColor"
          value={formData.primaryColor}
        />
        <ColorInput
          label="Secondary colour (cover background)"
          name="secondaryColor"
          value={formData.secondaryColor}
        />
      </div>
      <div className="long-input-box-container">
        <EditableFormInput
          name={"Short description"}
          type={"text"}
          value={formData.shortDescription}
          multiline={true}
        />
      </div>
      <div className="long-input-box-container">
        <EditableFormInput
          name={"Long description"}
          type={"text"}
          value={formData.longDescription}
          multiline={true}
          collapsible={true}
        />
      </div>
    </EditableFormCreator>
  );
}
