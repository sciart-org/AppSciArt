import Button from "../../../../components/ui/Button";

export default function DeliverButton({
  isVisible,
  itemToSubmit,
  style,
  onClick,
}) {
  if (isVisible) {
    return <></>;
  }

  return (
    <Button style={style} onClick={onClick} variant="primary">
      Deliver {itemToSubmit.toLowerCase()}
    </Button>
  );
}
