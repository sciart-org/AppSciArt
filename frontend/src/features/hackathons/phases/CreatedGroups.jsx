import { useContext, useEffect, useState } from "react";
import Button from "../../../components/ui/Button";
import useFetcher from "../../../utils/useFetcher";
import ParticipantList from "../../../components/domain/ParticipantList";
import Diagram from "../components/diagramming/Diagram";
import "./phases.css";
import { DiagramContext } from "../components/diagramming/DiagramContext";
import CreationProcessHeader from "../../../components/domain/CreationProcessHeader";
import { HackathonContext } from "../components/HackathonContext";
import GroupSeedResources from "../components/GroupSeedResources";
import ConfirmDeliveryModal from "./components/ConfirmDeliveryModal";
import DeliverButton from "./components/DeliverButton";
import Loading from "../../../components/ui/Loading";
import { ACTING_ROLES } from "../../../utils/useWebSockets";

export default function CreatedGroups() {
  const { hackathon, participation, setParticipation, socket } =
    useContext(HackathonContext);
  const isPhaseActive = hackathon.phase === "GROUP_WORK";

  const [justEntered, setJustEntered] = useState(true);
  const [error, setError] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);

  const { fetcher } = useFetcher(error, setError);

  const [joinedMapId, setJoinedMapId] = useState(null);
  const mapId = participation?.conceptualMap?.id;
  const hasJoinedGroupMap = !!mapId && joinedMapId === mapId;

  useEffect(() => {
    const shouldNotConnect =
      !socket ||
      !participation ||
      !isPhaseActive ||
      !participation?.hackathonId;
    const shouldNotJoinGroup = !participation?.conceptualMap?.id;

    if (shouldNotConnect || shouldNotJoinGroup) return;

    socket.emit(
      "join_hackathon_rooms",
      participation.hackathonId,
      ACTING_ROLES.PARTICIPANT,
      () => setJoinedMapId(mapId),
    );
  }, [mapId, socket, isPhaseActive]);

  if (!isPhaseActive) {
    return <h1>This phase is not active</h1>;
  }

  if (!participation?.groupSeed) {
    return (
      <>
        <h2>
          Now, you will work in groups to get familiar with the scientific
          seeds.
        </h2>
        <p>
          You don't have a group yet. Contact the hackathon organizers to get
          one assigned.
        </p>
      </>
    );
  }

  if (justEntered) {
    return (
      <>
        <h2>
          Now, you will work in groups to get familiar with the scientific
          seeds.
        </h2>
        <h3 style={{ marginBottom: "1rem", marginTop: "2rem" }}>
          Groups have been created! Your group will discover the seed:
        </h3>
        <h3 style={{ marginBlock: 0 }}>{participation?.groupSeed?.title}</h3>
        <ParticipantList
          participants={participation?.groupMembers}
          participantStyle={{ margin: "2vw 4vw 0 4vw", width: "6vw" }}
          isGroup={true}
          gridNumber={5}
          style={{
            width: "75%",
            margin: "auto",
            justifyContent: "center",
          }}
        />
        <Button
          style={{ marginTop: "2rem" }}
          variant="primary"
          onClick={() => {
            setJustEntered(false);
          }}
        >
          <p>Enter exploring group</p>
        </Button>
      </>
    );
  }

  if (participation?.conceptualMap?.isDelivered) {
    return (
      <>
        <CreationProcessHeader
          members={participation?.groupMembers}
          isGroup={true}
        >
          Exploring group
        </CreationProcessHeader>
        <h3 style={{ marginTop: "1rem" }}>
          Your conceptual map has been submitted! Feel free to take a break.
        </h3>
      </>
    );
  }

  const submitConceptualMap = async () => {
    if (!participation?.isGroupVoice) return;
    fetcher({
      url: `exploring-groups/${participation?.conceptualMap?.id}/conceptual-map/submit?broadcast=ALL`,
      method: "PATCH",
      body: { nodes, edges },
      onSuccess: (data) => {
        setParticipation(data);
      },
    });
  };

  return (
    <div>
      <ConfirmDeliveryModal
        openCondition={participation?.isGroupVoice && openModal}
        itemToSubmit={"Conceptual map"}
        onDeliver={() => {
          submitConceptualMap();
          setOpenModal(false);
        }}
        onCancel={() => setOpenModal(false)}
      />
      <CreationProcessHeader
        members={participation?.groupMembers}
        isGroup={true}
      >
        Exploring group
      </CreationProcessHeader>
      <div style={{ display: "flex" }}>
        <GroupSeedResources
          pdf={participation?.groupSeed?.seedPDF}
          seed={participation?.groupSeed}
        />
        <div style={{ flex: 1 }}>
          <DiagramContext value={{ nodes, edges, setNodes, setEdges }}>
            {hasJoinedGroupMap ? (
              <Diagram key={joinedMapId} socket={socket} />
            ) : (
              <Loading />
            )}
          </DiagramContext>
          <DeliverButton
            isVisible={!participation?.isGroupVoice}
            itemToSubmit={"Conceptual map"}
            onClick={() => setOpenModal(true)}
          />
        </div>
      </div>
    </div>
  );
}
