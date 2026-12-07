import type { WidgetNode } from "@/client/api";

import type { NodeContext } from "../types";
import { ButtonNode, ChipNode, SliderNode, ToggleNode, BadgeNode } from "./controls";
import { DeviceInfoNode, ListNode, StreakChartNode } from "./data";
import { LayoutNode } from "./layout";
import { ClockNode, DividerNode, ImageNode, ProgressNode, ShapeNode, SpacerNode } from "./media";
import { LinkNode, MetricNode, TextNode } from "./text";

type NodePreviewProps = {
  node: WidgetNode;
  ctx: NodeContext;
  root?: boolean;
  transparentBackground?: boolean;
};

/** Renders one WidgetSpec node. Unknown types from newer schemas are ignored. */
export function NodePreview({ node, ctx, root = false, transparentBackground = false }: NodePreviewProps) {
  switch (node.type) {
    case "column":
    case "row":
      return (
        <LayoutNode
          node={node}
          ctx={ctx}
          suppressSurface={root && transparentBackground}
          renderNode={(child) => <NodePreview node={child} ctx={ctx} />}
        />
      );
    case "text":
      return <TextNode node={node} ctx={ctx} />;
    case "metric":
      return <MetricNode node={node} ctx={ctx} />;
    case "link":
      return <LinkNode node={node} ctx={ctx} />;
    case "image":
      return <ImageNode node={node} ctx={ctx} />;
    case "clock":
      return <ClockNode node={node} ctx={ctx} />;
    case "progress":
      return <ProgressNode node={node} ctx={ctx} />;
    case "divider":
      return <DividerNode node={node} ctx={ctx} />;
    case "spacer":
      return <SpacerNode node={node} ctx={ctx} />;
    case "shape":
      return <ShapeNode node={node} ctx={ctx} />;
    case "device_info":
      return <DeviceInfoNode node={node} ctx={ctx} />;
    case "list":
      return <ListNode node={node} ctx={ctx} />;
    case "streak_chart":
      return <StreakChartNode node={node} ctx={ctx} />;
    case "button":
      return <ButtonNode node={node} ctx={ctx} />;
    case "toggle":
      return <ToggleNode node={node} ctx={ctx} />;
    case "slider":
      return <SliderNode node={node} ctx={ctx} />;
    case "chip":
      return <ChipNode node={node} ctx={ctx} />;
    case "badge":
      return <BadgeNode node={node} ctx={ctx} />;
    default:
      return null;
  }
}
