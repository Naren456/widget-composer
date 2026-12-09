import type { WidgetDataMap, WidgetNode } from "@/client/api";

import type { Palette, WidgetFont } from "./palette";

/** Everything a node renderer needs from the surrounding spec. */
export type NodeContext = {
  data: WidgetDataMap | null;
  palette: Palette;
  family?: WidgetFont;
};

export type NodeProps<T extends WidgetNode> = {
  node: T;
  ctx: NodeContext;
};
