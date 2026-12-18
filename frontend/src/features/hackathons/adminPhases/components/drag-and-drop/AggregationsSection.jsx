import useCollapsible from "../../../../../utils/useCollapsible";
import CollapsibleButton from "../../../../../components/ui/CollapsibleButton";
import CollapsibleWrapper from "../../../../../components/ui/CollapsibleWrapper";
import Column from "./Column";

export default function AggregationsSection({ data, title, children }) {
  const { collapsed, toggle } = useCollapsible();
  return (
    <Column data={data}>
      <h4
        className="group-box-header aggregation-section-header"
        onClick={toggle}
      >
        {title}
        {children && (
          <CollapsibleButton
            collapsed={collapsed}
            style={{ paddingLeft: "1rem" }}
          />
        )}
      </h4>
      <div className="aggregation-members">
        <CollapsibleWrapper collapsed={collapsed}>
          {children}
        </CollapsibleWrapper>
      </div>
    </Column>
  );
}
