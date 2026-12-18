import { createContext, useContext, useState } from "react";
import Button from "../../../components/ui/Button";
import useFetcher from "../../../utils/useFetcher";
import Modal from "../../../components/ui/Modal";
import { useNavigate } from "react-router";
import Loading from "../../../components/ui/Loading";
import { showSuccessMessage } from "../../../components/ui/Message";

const EditionActionContext = createContext(null);

const EditionActionModal = () => {
  const context = useContext(EditionActionContext);
  const { openModal, setOpenModal, action, onAction, loading } = context;

  return (
    <Modal openCondition={openModal}>
      <h3 style={{ textAlign: "center" }}>
        Are you sure you want to {action.toLowerCase()} this edition?
      </h3>
      {loading ? (
        <div>
          <Loading />
        </div>
      ) : (
        <>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "1rem",
            }}
          >
            <Button onClick={onAction} variant="primary">
              {action}
            </Button>
            <Button variant="secondary" onClick={() => setOpenModal(false)}>
              Cancel
            </Button>
          </div>
        </>
      )}
    </Modal>
  );
};

export const EditionActionButton = ({ edition, ...props }) => {
  const [error, setError] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const { fetcher } = useFetcher(error, setError);
  const navigate = useNavigate();

  const announceEdition = async (editionId) => {
    setLoading(true);
    await fetcher({
      url: `editions/${editionId}/announce`,
      method: "POST",
      onSuccess: () => {
        edition.state = "ACTIVE";
        navigate("/editions");
        showSuccessMessage("Edition announced successfully!");
      },
    }).finally(() => {
      setLoading(false);
      setOpenModal(false);
    });
  };

  const EditionButtonCreator = ({ action, onAction }) => {
    return (
      <EditionActionContext
        value={{ openModal, setOpenModal, action, onAction, loading }}
      >
        <EditionActionModal />
        <Button {...props} onClick={() => setOpenModal(true)}>
          {action}
        </Button>
      </EditionActionContext>
    );
  };

  switch (edition?.state) {
    case "PLANNED":
      return (
        <EditionButtonCreator
          action="Announce"
          onAction={() => announceEdition(edition.id)}
        />
      );

    case "ACTIVE":
      return (
        <Button {...props} onClick={() => console.log("Close")}>
          Close
        </Button>
      );

    case "CLOSED":
      return (
        <Button {...props} onClick={() => console.log("Publish")}>
          Publish
        </Button>
      );

    default:
      return null;
  }
};
