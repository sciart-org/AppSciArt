import Button from "../../../../components/ui/Button";
import ImageRenderer from "../../../../components/ui/ImageRenderer";
import logoFlowerBlack from "../../../../assets/logoFlowerBlack.png";

export default function FlowerCard({ item: flower }) {
  return (
    <div className="collection-item">
      <h2>{flower?.title || "Untitled flower"}</h2>
      <div>
        <ImageRenderer
          image={flower?.mainImage}
          placeholder={logoFlowerBlack}
          height={"18rem"}
        />
      </div>
      <div className="collection-item-details">
        <h4>Authors</h4>
        <p>
          {flower?.authors
            ?.map((a) => {
              return a?.name + " " + a?.surname;
            })
            .join(", ")}
        </p>
        <h4>Original seed</h4>
        <p>{flower?.seed?.title}</p>
      </div>
      <Button to={`/flowers/${flower?.id}`}>See more</Button>
    </div>
  );
}
