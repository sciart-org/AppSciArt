import Button from "../../../../components/ui/Button";
import ImageRenderer from "../../../../components/ui/ImageRenderer";
import logoFruitBlack from "../../../../assets/logoFruitBlack.png";

export default function FruitCard({ item: fruit }) {
  return (
    <div className="collection-item">
      <h2>{fruit?.title || "Untitled fruit"}</h2>
      <div>
        <ImageRenderer
          image={fruit?.mainImage}
          placeholder={logoFruitBlack}
          height={"18rem"}
        />
      </div>
      <div className="collection-item-details">
        <h4>Authors</h4>
        <p>
          {fruit?.authors
            ?.map((a) => {
              return a?.name + " " + a?.surname;
            })
            .join(", ")}
        </p>
        <h4>Original seed</h4>
        <p>{fruit?.seed?.title}</p>
      </div>
      <Button to={`/fruits/${fruit?.id}`}>See more</Button>
    </div>
  );
}
