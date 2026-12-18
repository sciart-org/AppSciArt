import tokenService from "../../utils/token.service.js";
import Button from "../ui/Button";

export default function AdminCreateButton({ entity, style }) {
  const isStaff = tokenService.getIsStaff();
  if (!isStaff) return null;

  return (
    <Button
      style={{ width: "20rem", marginBottom: "2rem", ...style }}
      to={"create"}
    >
      Create {entity}
    </Button>
  );
}
