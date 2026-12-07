import { Fragment, type ReactNode } from "react";
import { View } from "react-native";

import type { WidgetNode } from "@/client/api";

import type { NodeContext } from "../types";

type LayoutNodeType = Extract<WidgetNode, { type: "column" | "row" }>;

/** Column or row container; `suppressSurface` keeps a transparent root from painting a panel. */
export function LayoutNode({
  node,
  ctx,
  suppressSurface,
  renderNode,
}: {
  node: LayoutNodeType;
  ctx: NodeContext;
  suppressSurface: boolean;
  renderNode: (child: WidgetNode) => ReactNode;
}) {
  const isRow = node.type === "row";
  return (
    <View style={[
      { flexDirection: node.type, alignItems: isRow ? "center" : undefined, gap: node.gap ?? 6 },
      node.surface && !suppressSurface && { backgroundColor: ctx.palette.surface, borderRadius: node.radiusDp ?? 16, padding: node.paddingDp ?? 12 },
    ]}>
      {node.children.map((child, index) => (
        <Fragment key={`${child.type}-${index}`}>{renderNode(child)}</Fragment>
      ))}
    </View>
  );
}
