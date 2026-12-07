import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";

import type { WidgetNode } from "@/client/api";

import { resolve } from "../bindings";
import { fontStyle } from "../palette";
import { styles } from "../styles";
import type { NodeProps } from "../types";

type ImageNodeType = Extract<WidgetNode, { type: "image" }>;
type ClockNodeType = Extract<WidgetNode, { type: "clock" }>;
type ProgressNodeType = Extract<WidgetNode, { type: "progress" }>;
type DividerNodeType = Extract<WidgetNode, { type: "divider" }>;
type SpacerNodeType = Extract<WidgetNode, { type: "spacer" }>;
type ShapeNodeType = Extract<WidgetNode, { type: "shape" }>;

const IMAGE_BINDING = /^([a-z][a-z0-9_]{0,23})\.items\[(\d{1,2})\]\.imageUrl$/;

export function ImageNode({ node, ctx }: NodeProps<ImageNodeType>) {
  const match = IMAGE_BINDING.exec(node.source);
  const item = match ? ctx.data?.[match[1]]?.items[Number(match[2])] : ctx.data?.[node.source]?.items[0];
  if (!item?.imageData) {
    return <Text style={[styles.caption, { color: ctx.palette.muted }]}>{node.alt ?? "Image unavailable"}</Text>;
  }
  const mimeType = item.imageMimeType ?? "image/png";
  return (
    <Image
      source={{ uri: `data:${mimeType};base64,${item.imageData}` }}
      style={{ width: node.widthDp ?? 48, height: node.heightDp ?? 48, borderRadius: node.radiusDp ?? 12 }}
      contentFit={node.fit ?? "cover"}
      accessibilityLabel={node.alt ?? item.title ?? "Widget image"}
    />
  );
}

export function ClockNode({ node, ctx }: NodeProps<ClockNodeType>) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), node.showSeconds ? 1000 : 30_000);
    return () => clearInterval(timer);
  }, [node.showSeconds]);
  const time = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
    second: node.showSeconds ? "2-digit" : undefined,
    hour12: node.format === "12_hour",
  }).format(now);
  const date = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(now);
  return (
    <View>
      <Text style={[styles.clockTime, fontStyle(ctx.family), { color: ctx.palette.accent }]}>{time}</Text>
      {node.showDate && <Text style={[styles.caption, fontStyle(ctx.family), { color: ctx.palette.muted }]}>{date}</Text>}
    </View>
  );
}

export function ProgressNode({ node, ctx }: NodeProps<ProgressNodeType>) {
  const value = Number(resolve(node.valueBinding, ctx.data) ?? 0);
  const ratio = Math.max(0, Math.min(1, value / node.maxValue));
  const height = node.heightDp ?? 7;
  return (
    <View style={[styles.progress, { width: node.widthDp ?? 128 }]}>
      {node.label && <Text style={[styles.caption, fontStyle(ctx.family), { color: ctx.palette.muted }]} numberOfLines={1}>{node.label}</Text>}
      <View style={[styles.progressTrack, { height, backgroundColor: ctx.palette.border, borderRadius: height / 2 }]}>
        <View style={{ width: `${ratio * 100}%`, height: "100%", backgroundColor: ctx.palette.accent, borderRadius: height / 2 }} />
      </View>
    </View>
  );
}

export function DividerNode({ ctx }: NodeProps<DividerNodeType>) {
  return <View style={[styles.divider, { backgroundColor: ctx.palette.border }]} />;
}

export function SpacerNode({ node }: NodeProps<SpacerNodeType>) {
  return <View style={{ height: Math.min(node.sizeDp, 32) }} />;
}

export function ShapeNode({ node, ctx }: NodeProps<ShapeNodeType>) {
  const color = ctx.palette[node.colorToken ?? "accent"];
  const diameter = Math.min(node.widthDp, node.heightDp);
  const width = node.shape === "circle" ? diameter : node.widthDp;
  const height = node.shape === "circle" ? diameter : node.shape === "line" ? Math.max(node.heightDp, 2) : node.heightDp;
  const borderRadius = node.shape === "circle" || node.shape === "pill"
    ? Math.min(width, height) / 2
    : node.shape === "rounded_rectangle" ? Math.min(12, Math.min(width, height) / 4) : 0;
  return <View style={{ width, height, borderRadius, backgroundColor: color }} accessibilityLabel={`${node.shape} shape`} />;
}
