import Button from "../../../../components/ui/Button";

export default function CreateNodeButton(props) {
  return (
    <Button
      onClick={props.onClick}
      className={"create-node-button"}
      style={props.style}
    >
      {props.children}
    </Button>
  );
}
