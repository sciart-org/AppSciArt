import { useContext, useRef, useState } from "react";
import useWebSockets, { ACTING_ROLES } from "../../utils/useWebSockets";
import tokenService from "../../utils/token.service";
import { HackathonContext } from "./components/HackathonContext";
import PrepareHackathon from "./adminPhases/PrepareHackathon";
import { useEffect } from "react";
import CreateGroups from "./adminPhases/CreateGroups";
import "./adminPhases/adminPhases.css";
import SelectorBar from "../../components/buttons/SelectorBar";
import AsterButton from "../../components/buttons/AsterButton";
import { parseEnumValue } from "../../utils/commonUtils";
import ManageGroups from "./adminPhases/ManageGroups";
import ManageGroupPresentations from "./adminPhases/ManageGroupPresentations";
import { showErrorMessage } from "../../components/messages/Message";
import CreateTeams from "./adminPhases/CreateTeams";
import WarningText from "../../components/messages/WarningText";
import useFetcher from "../../utils/useFetcher";
import Loading from "../../components/messages/Loading";
import ManageTeams from "./adminPhases/ManageTeams";
import ManageTeamPresentations from "./adminPhases/ManageTeamPresentations";

export default function HackathonManagement({
  updateParticipationState,
  setHackathonSeeds,
  setExploringGroups,
  setCoCreationTeams,
}) {
  const {
    hackathon,
    setHackathon,
    setSocket,
    exploringGroups,
    coCreationTeams,
    isReadOnlyManagement,
  } = useContext(HackathonContext);

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const managementRole = tokenService.getIsStaff()
    ? ACTING_ROLES.STAFF
    : ACTING_ROLES.EVALUATOR;
  const { socket } = useWebSockets(!!hackathon, hackathon.id, managementRole);
  const { fetcher } = useFetcher(error, setError);

  const hackathonPhases = [
    "PREPARING",
    "GROUP_CREATION",
    "GROUP_WORK",
    "GROUP_PRESENTATION",
    "TEAM_CREATION",
    "TEAM_WORK",
    "TEAM_PRESENTATION",
  ];

  const [selectedPhase, setSelectedPhase] = useState(
    hackathonPhases.indexOf(hackathon.phase),
  );

  const exploringGroupsRef = useRef(exploringGroups);
  useEffect(() => {
    exploringGroupsRef.current = exploringGroups;
  }, [exploringGroups]);

  const coCreationTeamsRef = useRef(coCreationTeams);
  useEffect(() => {
    coCreationTeamsRef.current = coCreationTeams;
  }, [coCreationTeams]);

  const fetchExploringGroups = async () => {
    await fetcher({
      url: `hackathons/${hackathon.id}/clusters/${0}/exploring-groups`,
      onSuccess: (data) => setExploringGroups(data),
    });
  };

  const fetchCoCreationTeams = async () => {
    await fetcher({
      url: `hackathons/${hackathon.id}/clusters/${0}/co-creation-teams`,
      onSuccess: (data) => setCoCreationTeams(data),
    });
  };

  const fetchSeeds = async () => {
    await fetcher({
      url: `seeds?hackathonId=${hackathon.id}`,
      onSuccess: (data) => setHackathonSeeds(data),
    });
  };

  const fetchHackathonItems = async () => {
    try {
      await Promise.all([
        fetchExploringGroups(),
        fetchCoCreationTeams(),
        fetchSeeds(),
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setSelectedPhase(hackathonPhases.indexOf(hackathon.phase));
    fetchHackathonItems();
  }, [hackathon.phase]);

  useEffect(() => {
    if (!socket) return;
    setSocket(socket);
    socket.on("hackathon:updated", (hackathonChanges) => {
      if (hackathonChanges.id !== hackathon.id) return;
      setHackathon((prev) => ({ ...prev, ...hackathonChanges }));
    });

    socket.on("participation:updated", (participationChanges) => {
      updateParticipationState(participationChanges);
    });

    socket.on("group:updated", (groupChanges) => {
      const isKnownGroup = exploringGroupsRef.current.some(
        (g) => g.id === groupChanges.id,
      );
      if (!isKnownGroup) {
        fetchExploringGroups();
        return;
      }
      setExploringGroups((prev) =>
        prev.map((g) =>
          g.id === groupChanges.id ? { ...g, ...groupChanges } : g,
        ),
      );
    });

    socket.on("team:updated", (teamChanges) => {
      const isKnownTeam = coCreationTeamsRef.current.some(
        (t) => t.id === teamChanges.id,
      );
      if (!isKnownTeam) {
        fetchCoCreationTeams();
        return;
      }
      setCoCreationTeams((prev) =>
        prev.map((f) =>
          f.id === teamChanges.id ? { ...f, ...teamChanges } : f,
        ),
      );
    });

    socket.on("error_message", (error) => {
      showErrorMessage(error);
    });
  }, [socket]);

  const phaseScreen = () => {
    const isFuturePhase =
      selectedPhase > hackathonPhases.indexOf(hackathon.phase);
    const isPastPhase =
      selectedPhase < hackathonPhases.indexOf(hackathon.phase);

    if (isFuturePhase) {
      return <p className="empty-search">Phase not yet started</p>;
    }

    const screens = {
      PREPARING: <PrepareHackathon />,
      GROUP_CREATION: isReadOnlyManagement ? (
        <h2>
          {isPastPhase
            ? "Exploring groups already created"
            : "Creating exploring groups..."}
        </h2>
      ) : (
        <CreateGroups />
      ),
      GROUP_WORK: <ManageGroups />,
      GROUP_PRESENTATION: <ManageGroupPresentations />,
      TEAM_CREATION: isReadOnlyManagement ? (
        <h2>
          {isPastPhase
            ? "Co-creation teams already created"
            : "Creating co-creation teams..."}
        </h2>
      ) : (
        <CreateTeams />
      ),
      TEAM_WORK: <ManageTeams />,
      TEAM_PRESENTATION: <ManageTeamPresentations />,
    };

    return (
      screens[hackathonPhases[selectedPhase]] ?? (
        <h2>Unknown phase: {hackathon.phase}</h2>
      )
    );
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="hackathon-management-page">
      <h1 style={{ marginTop: 0 }}>{hackathon.internalName}</h1>
      <SelectorBar className="hackathon-phase-selector">
        {hackathonPhases.map((p) => {
          const isSelected = selectedPhase === hackathonPhases.indexOf(p);
          const isCurrent = p === hackathon.phase;
          const isPast =
            hackathonPhases.indexOf(p) <
            hackathonPhases.indexOf(hackathon.phase);

          return (
            <div style={{ position: "relative", flex: 1 }}>
              <AsterButton
                onClick={() => setSelectedPhase(hackathonPhases.indexOf(p))}
                style={{ borderRadius: 0, width: "100%" }}
                className={[
                  isCurrent ? "current-hackathon-phase" : "",
                  isSelected
                    ? "aster-button-hover"
                    : isPast
                      ? "past-hackathon-phase"
                      : "",
                ].join(" ")}
              >
                {parseEnumValue(p)}
              </AsterButton>
              {isPast && isSelected && (
                <WarningText className="hackathon-warning-phase">
                  ⚠ This is a past phase
                </WarningText>
              )}
            </div>
          );
        })}
      </SelectorBar>
      {phaseScreen()}
    </div>
  );
}
