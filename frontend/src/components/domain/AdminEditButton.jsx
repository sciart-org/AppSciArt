import tokenService from "../../utils/token.service.js";
import Button from "../ui/Button";

export default function AdminEditButton({
  entityName,
  entity,
  variant = "secondary",
}) {
  const isStaff = tokenService.getIsStaff();
  if (!isStaff) return null;

  return (
    <Button to={`/${entityName}/${entity?.id}`} variant={variant}>
      Edit
    </Button>
  );
}
