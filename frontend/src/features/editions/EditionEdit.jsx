import EditionCollectionButtons from "./components/EditionCollectionButtons";
import Button from "../../components/ui/Button";
import { useState } from "react";
import useFetcher from "../../utils/useFetcher";
import Loading from "../../components/ui/Loading";
import {
  fileToBase64,
  filterNotChangedFields,
  getFormData,
  scrollToTop,
} from "../../utils/commonUtils";
import { EditionEditContext } from "./components/EditionEditContext";
import "./EditionDetails.css";
import EditionDetails from "./EditionDetails";
import EditionCard from "./components/EditionCard";
import SelectorBar from "../../components/ui/SelectorBar";
import EditionForm from "./EditionForm";
import { EditionActionButton } from "./components/EditionActionButton";

export default function EditionEdit({ edition: editingEdition }) {
  const [edition, setEdition] = useState(editingEdition);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);

  const showPreview = previewItem != null;
  const showDetailsPreview = previewItem === 0;

  const { fetcher } = useFetcher(error, setError);

  const [formData, setFormData] = useState(getFormData(edition));

  if (loading) {
    return <Loading />;
  }

  const handleInputChange = async (e) => {
    const { name, type, files, value } = e.target;

    setFormData({
      ...formData,
      [name]: type === "file" ? await fileToBase64(files[0]) : value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!isEditing) {
      setIsEditing(true);
      return;
    }

    setLoading(true);
    const body = filterNotChangedFields(formData, edition);
    if (Object.keys(body).length === 0) {
      setIsEditing(false);
      setLoading(false);
      return;
    }
    fetcher({
      url: "editions/" + edition.id,
      method: "PUT",
      body,
      onSuccess: (data) => {
        setFormData(getFormData(data));
        setEdition((prev) => ({ ...prev, ...data }));
      },
      onError: () => {
        setFormData(getFormData(edition));
      },
    }).finally(() => {
      setIsEditing(false);
      setLoading(false);
    });
  };

  if (showPreview) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <h1>{edition?.name} (preview)</h1>
        <Button onClick={() => setPreviewItem(null)}>Exit preview</Button>
        <SelectorBar style={{ marginTop: "4vh" }}>
          <Button
            onClick={() => setPreviewItem(0)}
            pressed={showDetailsPreview}
          >
            Details preview
          </Button>
          <Button
            onClick={() => setPreviewItem(1)}
            pressed={!showDetailsPreview}
          >
            Card preview
          </Button>
        </SelectorBar>
        <hr />
        {previewItem === 0 ? (
          <EditionDetails edition={formData} />
        ) : (
          <EditionCard
            forceNotStaff={true}
            edition={formData}
            style={{ marginTop: "4vh" }}
          />
        )}
      </div>
    );
  }

  return (
    <EditionEditContext value={{ isEditing, handleInputChange }}>
      <div>
        <h1>{edition?.name}</h1>
        <Button
          onClick={() => {
            setPreviewItem(0);
          }}
          type="button"
          variant="secondary"
          style={{ marginBottom: "4vh" }}
        >
          Preview
        </Button>
        <EditionForm
          handleInputChange={handleInputChange}
          handleSubmit={handleSubmit}
          formData={formData}
          isEditable={isEditing}
          onCancel={() => {
            setIsEditing(false);
            setFormData(getFormData(edition));
          }}
        />
        <div className="button-row">
          {!isEditing && (
            <>
              <Button
                onClick={() => {
                  setIsEditing(true);
                  scrollToTop(window.innerHeight * 0.3);
                }}
              >
                Edit
              </Button>
              <EditionActionButton
                type="button"
                variant="secondary"
                edition={edition}
              />
            </>
          )}
        </div>
        <hr />
        <EditionCollectionButtons editionId={edition?.id} />
      </div>
    </EditionEditContext>
  );
}
