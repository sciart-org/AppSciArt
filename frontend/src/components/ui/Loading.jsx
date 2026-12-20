import FlowerLogo from "./logos/FlowerLogo";
import "./Loading.css";

export default function Loading() {
  return (
    <div className="loading-container" role="status">
      <FlowerLogo className="spinner-flower" />
      <p className="loading-text">Loading</p>
    </div>
  );
}
