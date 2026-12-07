import { Text, View } from "react-native";

import type { WidgetNode } from "@/client/api";

import { resolve, template } from "../bindings";
import { fontStyle, onAccent } from "../palette";
import { styles } from "../styles";
import type { NodeProps } from "../types";

type ButtonNodeType = Extract<WidgetNode, { type: "button" }>;
type ToggleNodeType = Extract<WidgetNode, { type: "toggle" }>;
type SliderNodeType = Extract<WidgetNode, { type: "slider" }>;
type ChipNodeType = Extract<WidgetNode, { type: "chip" }>;
type BadgeNodeType = Extract<WidgetNode, { type: "badge" }>;

export function ButtonNode({ node, ctx }: NodeProps<ButtonNodeType>) {
  return (
    <View style={[styles.button, { backgroundColor: ctx.palette.accent, borderRadius: 20 }]}>
      <Text style={[styles.buttonLabel, fontStyle(ctx.family), { color: onAccent(ctx.palette.accent) }]}>{template(node.label, ctx.data)}</Text>
    </View>
  );
}

export function ToggleNode({ node, ctx }: NodeProps<ToggleNodeType>) {
  const on = node.isOn ? ctx.palette.accent : ctx.palette.muted;
  return (
    <View style={styles.toolRow}>
      <Text style={[styles.toggleLabel, fontStyle(ctx.family), { color: ctx.palette.text }]}>{template(node.label, ctx.data)}</Text>
      <View style={[styles.switchTrack, { backgroundColor: on, justifyContent: node.isOn ? "flex-end" : "flex-start" }]}>
        <View style={styles.switchThumb} />
      </View>
    </View>
  );
}

export function SliderNode({ node, ctx }: NodeProps<SliderNodeType>) {
  const value = Number(resolve(node.valueBinding, ctx.data) ?? node.minValue);
  const ratio = Math.max(0, Math.min(1, (value - node.minValue) / Math.max(1, node.maxValue - node.minValue)));
  return (
    <View style={styles.sliderContainer}>
      <View style={styles.sliderLabelRow}>
        <Text style={[styles.sliderValue, fontStyle(ctx.family), { color: ctx.palette.text }]} numberOfLines={1}>{node.label}</Text>
        <Text style={[styles.sliderValue, fontStyle(ctx.family), { color: ctx.palette.muted }]}>{String(Math.round(value))}</Text>
      </View>
      <View style={[styles.sliderTrack, { backgroundColor: ctx.palette.border }]}>
        <View style={{ width: `${ratio * 100}%`, height: "100%", backgroundColor: ctx.palette.accent, borderRadius: 99 }} />
      </View>
    </View>
  );
}

export function ChipNode({ node, ctx }: NodeProps<ChipNodeType>) {
  const isSelected = node.isSelected ? ctx.palette.accent : ctx.palette.muted;
  return (
    <View style={[styles.chip, { backgroundColor: node.isSelected ? ctx.palette.accent : ctx.palette.surface }]}>
      <Text style={[styles.chipLabel, fontStyle(ctx.family), { color: node.isSelected ? onAccent(ctx.palette.accent) : isSelected }]}>{template(node.label, ctx.data)}</Text>
    </View>
  );
}

const BADGE_TONES: Record<BadgeNodeType["tone"], { background: string; text: string }> = {
  neutral: { background: "#211F26", text: "#E6E1E5" },
  info: { background: "#1565C0", text: "#FFFFFF" },
  success: { background: "#1B5E20", text: "#FFFFFF" },
  warning: { background: "#F9A825", text: "#211F1A" },
  danger: { background: "#B3261E", text: "#FFFFFF" },
};

export function BadgeNode({ node, ctx }: NodeProps<BadgeNodeType>) {
  const tone = node.tone === "neutral"
    ? { background: ctx.palette.surface, text: ctx.palette.text }
    : BADGE_TONES[node.tone];
  return (
    <View style={[styles.badge, { backgroundColor: tone.background }]}>
      <Text style={[styles.badgeText, fontStyle(ctx.family), { color: tone.text }]} numberOfLines={1}>{template(node.label, ctx.data)}</Text>
    </View>
  );
}
