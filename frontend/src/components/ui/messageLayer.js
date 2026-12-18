export const MESSAGE_LAYER_ID = "message-layer";

export function raiseMessagesAboveModals() {
  const messageLayer = document.getElementById(MESSAGE_LAYER_ID);
  if (!messageLayer?.matches(":popover-open")) return;
  messageLayer.hidePopover();
  messageLayer.showPopover();
}
