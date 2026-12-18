import Seed from "../../../components/domain/products/Seed";
import Flower from "../../../components/domain/products/Flower";
import Fruit from "../../../components/domain/products/Fruit";
import Button from "../../../components/ui/Button";
import "../EditionDetails.css";

export default function EditionCollectionButtons({ editionId }) {
  return (
    <>
      <h2>Explore all collections</h2>
      <div className="edition-collections-container">
        <Button to={`/seeds?editionId=${editionId}`}>
          <Seed />
          <p>Seeds</p>
        </Button>
        <Button to={`/flowers?editionId=${editionId}`}>
          <Flower />
          <p>Flowers</p>
        </Button>
        <Button to={`/fruits?editionId=${editionId}`}>
          <Fruit />
          <p>Fruits</p>
        </Button>
      </div>
    </>
  );
}
