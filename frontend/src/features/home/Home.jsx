import Button from "../../components/ui/Button.jsx";
import SciArtProducts from "../../components/domain/products/SciArtProducts.jsx";
import QuickRegisterBar from "./components/QuickRegisterBar.jsx";
import tokenService from "../../utils/token.service.js";
import InspiringScientist from "../../components/domain/roles/InspiringScientist.jsx";
import Participant from "../../components/domain/roles/Participant.jsx";
import NextHackathon from "../../components/domain/NextHackathon.jsx";
import EditionBand from "./components/EditionBand.jsx";
import { useThemeEdition } from "../../app/EditionThemeContext";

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
        <Button to={"/about-the-hackathon"}>Find all the details here</Button>
      </div>
    </>
  );
}

export default function Home() {
  const jwt = tokenService.getLocalAccessToken();
  const themeEdition = useThemeEdition();
  return (
    <>
      {themeEdition ? (
        <EditionBand edition={themeEdition} />
      ) : (
        <h1>This is SciArt</h1>
      )}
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
