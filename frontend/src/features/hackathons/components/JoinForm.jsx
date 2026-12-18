import React from "react";
import FormInput from "../../../components/form/FormInput.jsx";
import FormSelect from "../../../components/form/FormSelect.jsx";
import Button from "../../../components/ui/Button.jsx";

export default function JoinForm(props) {
  const { onSubmit, formData, setFormData, showButton } = props;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="register-form">
      <div className="input-box-container">
        <FormSelect
          name={"What roles could you take on during the hackathon?"}
          options={["Artist", "Technologist", "Scientist", "Other"]}
          value={formData.roles}
          setValue={(v) => {
            setFormData({ ...formData, roles: v });
          }}
          required={true}
          multiple={true}
          placeholder={"Select roles..."}
        />
        <FormInput
          name={"Why are you interested in this hackathon?"}
          type={"text"}
          value={formData.interests || ""}
          onChange={(e) =>
            setFormData({ ...formData, interests: e.target.value })
          }
          placeholder={"Interests..."}
          multiline={true}
        />
      </div>
      {showButton && (
        <Button type="submit" variant="primary">
          Join
        </Button>
      )}
    </form>
  );
}
