import { useEffect, useState } from "react";
import useFetcher from "../../utils/useFetcher.js";
import HackathonCard from "./HackathonCard.jsx";

export default function NextHackathon({ title }) {
  const [error, setError] = useState(null);
  const { fetcher } = useFetcher(error, setError);
  const [hackathon, setHackathon] = useState(null);

  useEffect(() => {
    fetcher({
      url: "hackathons?filter=closest",
      onSuccess: (data) => {
        setHackathon(data);
      },
    });
  }, []);

  if (!hackathon) {
    return <></>;
  }

  return (
    <div style={{ justifyItems: "center", display: "inline-block" }}>
      {title && <h2 style={{ textAlign: "start" }}>{title}</h2>}
      <HackathonCard hackathon={hackathon} />
    </div>
  );
}
