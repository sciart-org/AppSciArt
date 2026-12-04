import AsterButton from "../../components/buttons/AsterButton.jsx";
import SciArtProducts from "../../components/sciartProducts/SciArtProducts.jsx";
import QuickRegisterBar from "./components/QuickRegisterBar.jsx";
import tokenService from "../../utils/token.service.js";
import InspiringScientist from "../../components/roles/InspiringScientist.jsx";
import Participant from "../../components/roles/Participant.jsx";
import NextHackathon from "../../components/cards/NextHackathon.jsx";

function Roles() {
  return (
    <div className="roles-container">
      <div>
        <InspiringScientist />
        <h3>Inspiring Scientists</h3>
      </div>
      <div>
        <Participant
          size={"10vw"}
          style={{ width: "10vw", marginInline: "auto" }}
        />
        <h3>Participants</h3>
      </div>
    </div>
  );
}

function MoreInfoSection() {
  return (
    <>
      <h2>Want to dive deeper into the process?</h2>
      <div>
        <AsterButton to={"/about-the-hackathon"}>
          <text>Find all the details here</text>
        </AsterButton>
      </div>
    </>
  );
}

export default function Home() {
  const jwt = tokenService.getLocalAccessToken();
  return (
    <>
      <h1>This is SciArt</h1>
      <SciArtProducts fixed={true} />
      <Roles />
      <hr />
      <MoreInfoSection />
      {!jwt && (
        <>
          <hr />
          <QuickRegisterBar />
        </>
      )}
      <NextHackathon title="Next event" />
    </>
  );
}
