import Button from "../../../../components/ui/Button";
import ImageRenderer from "../../../../components/ui/ImageRenderer";
import logoSeedBlack from "../../../../assets/logoSeedBlack.png";

export default function SeedCard({ item: seed }) {
  return (
    <div className="collection-item">
      <h2 style={{ marginInline: "1rem" }}>{seed?.title}</h2>
      <div>
        <ImageRenderer
          image={seed?.mainImage}
          placeholder={logoSeedBlack}
          height={"18rem"}
        />
      </div>
      <div className="collection-item-details">
        <h4>Inspiring Scientists</h4>
        <p>
          {seed?.authors
            ?.map((a) => {
              return a?.name + " " + a?.surname;
            })
            .join(", ")}
        </p>
        <h4>Branches of knowledge</h4>
        <p>{seed?.branchesOfKnowledge?.join(", ")}</p>
      </div>
      <Button to={`/seeds/${seed?.id}`}>See more</Button>
    </div>
  );
}
