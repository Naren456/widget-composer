import { Text, View } from "react-native";

import type { WidgetNode } from "@/client/api";

import { resolve, template } from "../bindings";
import { fontStyle } from "../palette";
import { styles } from "../styles";
import type { NodeProps } from "../types";

type TextNodeType = Extract<WidgetNode, { type: "text" }>;
type MetricNodeType = Extract<WidgetNode, { type: "metric" }>;
type LinkNodeType = Extract<WidgetNode, { type: "link" }>;

export function TextNode({ node, ctx }: NodeProps<TextNodeType>) {
  const { data, palette, family } = ctx;
  return (
    <Text
      style={[
        styles.text,
        fontStyle(family),
        { color: node.colorToken ? palette[node.colorToken] : node.style === "caption" ? palette.muted : palette.text },
        node.fontSizeDp !== undefined && { fontSize: node.fontSizeDp, lineHeight: Math.round(node.fontSizeDp * 1.35) },
        node.weight && { fontWeight: node.weight === "bold" ? "700" : node.weight === "medium" ? "600" : "400" },
        node.style === "title" && styles.title,
        node.style === "caption" && styles.caption,
      ]}
    >
      {template(node.text, data)}
    </Text>
  );
}

export function MetricNode({ node, ctx }: NodeProps<MetricNodeType>) {
  const { data, palette, family } = ctx;
  return (
    <View style={styles.metric}>
      <Text style={[styles.metricValue, fontStyle(family), { color: palette.accent }]}>{resolve(node.valueBinding, data) ?? "–"}</Text>
      <Text style={[styles.caption, fontStyle(family), { color: palette.muted }]}>{node.label}</Text>
    </View>
  );
}

export function LinkNode({ node, ctx }: NodeProps<LinkNodeType>) {
  return <Text style={[styles.linkLabel, fontStyle(ctx.family), { color: ctx.palette.accent }]}>{node.label}</Text>;
}
