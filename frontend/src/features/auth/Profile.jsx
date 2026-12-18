import React from "react";
import Button from "../../components/ui/Button.jsx";
import tokenService from "../../utils/token.service.js";

export default function Profile() {
  return (
    <div style={{ padding: "10vh" }}>
      <Button
        onClick={() => {
          tokenService.removeUser();
          window.location.href = "/";
        }}
      >
        Log out
      </Button>
    </div>
  );
}
