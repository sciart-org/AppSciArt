import { useContext } from "react";
import Meet from "../../home/components/Meet";
import { HackathonContext } from "../components/HackathonContext";

export default function PreparingHackathon() {
  const { hackathon } = useContext(HackathonContext);

  return (
    <>
      <h1>Welcome! We are getting started...</h1>
      {hackathon.type !== "ON_SITE" && <Meet />}
    </>
  );
}
