import { Handle, Position, type NodeProps } from "@xyflow/react";
import { useFunnelStore } from "../../store/funnelStore";
import { findCatalogItem } from "./catalog";
import { ActionDiamond, AiTile, PageThumb, SocialBadge, SourceBadge } from "./ItemVisual";
import type { StepNode as StepNodeType } from "../../types/funnel";

export function StepNode({ id, data }: NodeProps<StepNodeType>) {
  const isSelected = useFunnelStore((s) => s.selectedNodeIds.includes(id));
  const item = findCatalogItem(data.category, data.itemId);
  const selectedClass = isSelected ? " selected" : "";

  if (item?.category === "page") {
    return (
      <div className={`step-node step-node--page${selectedClass}`}>
        <Handle type="target" position={Position.Left} />
        <PageThumb item={item} />
        <div className="step-node__caption">{data.label}</div>
        <Handle type="source" position={Position.Right} />
      </div>
    );
  }

  if (item?.category === "action") {
    return (
      <div className={`step-node step-node--action${selectedClass}`}>
        <Handle type="target" position={Position.Left} />
        <ActionDiamond item={item} />
        <span className="step-node__label">{data.label}</span>
        <Handle type="source" position={Position.Right} />
      </div>
    );
  }

  if (item?.category === "ai") {
    return (
      <div className={`step-node step-node--source step-node--ai${selectedClass}`}>
        <Handle type="target" position={Position.Left} />
        <div className="step-node__head">
          <AiTile item={item} size={26} />
          <span className="step-node__label">{data.label}</span>
        </div>
        {data.notes && <div className="step-node__notes">{data.notes}</div>}
        <Handle type="source" position={Position.Right} />
      </div>
    );
  }

  if (item?.category === "social") {
    return (
      <div className={`step-node step-node--source step-node--social${selectedClass}`}>
        <Handle type="target" position={Position.Left} />
        <div className="step-node__head">
          <SocialBadge item={item} size={26} />
          <span className="step-node__label">{data.label}</span>
        </div>
        {data.notes && <div className="step-node__notes">{data.notes}</div>}
        <Handle type="source" position={Position.Right} />
      </div>
    );
  }

  return (
    <div className={`step-node step-node--source${selectedClass}`}>
      <Handle type="target" position={Position.Left} />
      <div className="step-node__head">
        {item && <SourceBadge item={item} size={24} />}
        <span className="step-node__label">{data.label}</span>
      </div>
      {data.notes && <div className="step-node__notes">{data.notes}</div>}
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
