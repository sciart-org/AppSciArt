import { useSearchParams } from "react-router";
import { HACKATHON_VIEWS } from "./hackathonViews";
import "./ViewSwitch.css";

const VIEW_LABELS = [
  [HACKATHON_VIEWS.MANAGEMENT, "Management"],
  [HACKATHON_VIEWS.PARTICIPATION, "My participation"],
];

export default function ViewSwitch({ selectedView, onSwitchView }) {
  const [, setSearchParams] = useSearchParams();

  const switchTo = (view) => {
    if (view === selectedView) return;
    onSwitchView();
    setSearchParams({ view });
  };

  return (
    <div className="hackathon-view-switch">
      <span className="hackathon-view-switch-label">View</span>
      <div className="hackathon-view-switch-options" role="group">
        {VIEW_LABELS.map(([view, label]) => (
          <button
            key={view}
            type="button"
            aria-pressed={view === selectedView}
            className="hackathon-view-switch-option"
            onClick={() => switchTo(view)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
