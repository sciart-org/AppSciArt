import { useContext, useEffect, useState } from "react";
import { HackathonContext } from "../components/HackathonContext";
import Button from "../../../components/ui/Button";
import FormInput from "../../../components/form/FormInput";
import Participant from "../../../components/domain/roles/Participant";
import Table from "../../../components/ui/Table";
import useFetcher from "../../../utils/useFetcher";
import { showSuccessMessage } from "../../../components/ui/Message";
import ConfirmPhaseChangeModal from "./components/ConfirmPhaseChangeModal";
import {
  getFullParticipantName,
  sortParticipantsBySurname,
} from "../../../utils/commonUtils";
import Clickable from "../../../components/ui/Clickable";

export default function PrepareHackathon() {
  const {
    hackathon,
    setHackathon,
    handleNextPhase,
    updateParticipant,
    isReadOnlyManagement,
  } = useContext(HackathonContext);

  const isCurrentPhase = hackathon.phase === "PREPARING";

  const [error, setError] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [meetLink, setMeetLink] = useState(hackathon.meetLink ?? "");

  const { fetcher } = useFetcher(error, setError);

  useEffect(() => {
    if (meetLink === hackathon.meetLink) return;
    setMeetLink(hackathon.meetLink);
  }, [hackathon.meetLink]);

  const handleSubmitLink = (e) => {
    e.preventDefault();
    if (hackathon.meetLink === meetLink) return;
    fetcher({
      url: `hackathons/${hackathon.id}?broadcast=ALL`,
      method: "PUT",
      body: { meetLink },
      onSuccess: (updatedHackathon) => {
        showSuccessMessage("Meet link updated successfully");
        setHackathon(updatedHackathon);
        setMeetLink(updatedHackathon.meetLink);
      },
    });
  };

  const handleToggleConfirmed = (participant) => {
    updateParticipant(
      participant.userProfile.id,
      { hasConfirmedAssistance: !participant.hasConfirmedAssistance },
      { broadcast: "STAFF" },
    );
  };

  const participantsColumns = [
    {
      key: "name",
      label: "Name",
      render: (p) => getFullParticipantName(p),
    },
    { key: "email", label: "Email", render: (p) => p.userProfile?.email },
    {
      key: "confirmed",
      label: "Assisting",
      width: "2rem",
      render: (p) => (
        <input
          type="checkbox"
          checked={p.hasConfirmedAssistance}
          onChange={() => {
            if (isReadOnlyManagement) return;
            handleToggleConfirmed(p);
          }}
          style={{
            cursor: isReadOnlyManagement ? "default" : "pointer",
            marginInline: "auto",
            display: "block",
          }}
        />
      ),
    },
  ];

  return (
    <div className="prepare-page">
      <ConfirmPhaseChangeModal
        openCondition={openModal}
        onConfirm={() => {
          setOpenModal(false);
          handleNextPhase();
        }}
        onCancel={() => setOpenModal(false)}
      >
        {hackathon.participations.some((p) => !p.hasConfirmedAssistance) ? (
          <p>Some participants have not confirmed their assistance yet</p>
        ) : undefined}
      </ConfirmPhaseChangeModal>

      {isReadOnlyManagement ? (
        <div>
          <h3 style={{ margin: 0, marginLeft: "-1rem", textAlign: "start" }}>
            Meet link
          </h3>
          <Clickable onClick={() => window.open(meetLink, "_blank")}>
            <p>{meetLink}</p>
          </Clickable>
        </div>
      ) : (
        <form onSubmit={handleSubmitLink} className="meet-link-form">
          <FormInput
            name="Meet Link"
            type="text"
            value={meetLink}
            onChange={(e) =>
              setMeetLink(e.target.value === "" ? null : e.target.value)
            }
            style={{ minWidth: "30vw" }}
          />
          <Button type="submit" className="meet-link-submit">
            Submit
          </Button>
        </form>
      )}

      <section className="participants-section">
        <div className="participants-header">
          <Participant className="participants-icon" />
          <h2>Participants — Confirm their assistance</h2>
        </div>
        <Table
          columns={participantsColumns}
          data={sortParticipantsBySurname(hackathon.participations)}
          emptyMessage="No participants yet."
        />
      </section>

      {isCurrentPhase && !isReadOnlyManagement && (
        <div className="create-groups-section">
          <p>Is everybody here?</p>
          <Button onClick={() => setOpenModal(true)} variant="primary">
            Start hackathon
          </Button>
        </div>
      )}
    </div>
  );
}
