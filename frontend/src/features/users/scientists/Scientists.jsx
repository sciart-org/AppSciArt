import { useEffect, useState } from "react";
import useFetcher from "../../../utils/useFetcher";
import Loading from "../../../components/ui/Loading";
import Button from "../../../components/ui/Button";
import { CiEdit } from "react-icons/ci";
import "../users.css";
import InvitationModal from "./InvitationModal";
import EditScientistModal from "./EditScientistModal";
import Table from "../../../components/ui/Table";
import TextLink from "../../../components/ui/TextLink";

export default function Scientists() {
  const [scientists, setScientists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [editingScientist, setEditingScientist] = useState(null);
  const showEditModal = !!editingScientist;

  const { fetcher } = useFetcher(error, setError);

  useEffect(() => {
    fetcher({
      url: "scientists",
      onSuccess: (data) => {
        setScientists(data);
      },
    }).finally(() => setLoading(false));
  }, [showEditModal, showInviteModal]);

  const scientistsColumns = [
    { key: "name", label: "Name", render: (s) => `${s.name} ${s.surname}` },
    { key: "email", label: "Email" },
    {
      key: "editions",
      label: "Editions",
      width: "40%",
      render: (s) => (
        <ul>
          {s.editions.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      width: "4rem",
      render: (s) => (
        <TextLink
          onClick={() => setEditingScientist(s)}
          aria-label="Edit scientist"
          style={{ display: "flex", justifyContent: "center" }}
        >
          <CiEdit size="1.5rem" color="black" />
        </TextLink>
      ),
    },
  ];

  if (loading) {
    return (
      <>
        <h1>Scientists</h1>
        <div>
          <Loading />
        </div>
      </>
    );
  }

  return (
    <div>
      <InvitationModal
        openModal={showInviteModal}
        setOpenModal={setShowInviteModal}
      />
      <EditScientistModal
        openModal={showEditModal}
        setOpenModal={(value) => {
          if (!value) setEditingScientist(null);
        }}
        scientist={editingScientist}
      />
      <h1>Scientists</h1>
      <Button
        style={{ marginBottom: "2rem" }}
        onClick={() => setShowInviteModal(true)}
      >
        Invite scientist
      </Button>
      <Table
        columns={scientistsColumns}
        data={scientists}
        emptyMessage="No scientists found."
      />
    </div>
  );
}
