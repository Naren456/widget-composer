import { Text, View } from "react-native";

import type { WidgetNode } from "@/client/api";

import { fontStyle } from "../palette";
import { styles } from "../styles";
import type { NodeProps } from "../types";

type DeviceInfoNodeType = Extract<WidgetNode, { type: "device_info" }>;
type ListNodeType = Extract<WidgetNode, { type: "list" }>;
type StreakNodeType = Extract<WidgetNode, { type: "streak_chart" }>;

// Device metrics are only live inside the Android widget; the app preview states that.
const LIVE_ON_ANDROID = "Live on Android";

export function DeviceInfoNode({ node, ctx }: NodeProps<DeviceInfoNodeType>) {
  const { palette, family } = ctx;
  const label = node.label ?? node.metric.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  const display = node.display ?? (node.metric === "battery_level" || node.metric === "storage_used_percent" ? "progress" : "text");
  if (display === "metric") {
    return (
      <View style={styles.metric}>
        <Text style={[styles.metricValue, fontStyle(family), { color: palette.accent }]}>{LIVE_ON_ANDROID}</Text>
        <Text style={[styles.caption, fontStyle(family), { color: palette.muted }]}>{label}</Text>
      </View>
    );
  }
  if (display === "progress") {
    return (
      <View style={[styles.progress, { width: 128 }]}>
        <Text style={[styles.caption, fontStyle(family), { color: palette.muted }]}>{label} · {LIVE_ON_ANDROID}</Text>
        <View style={[styles.progressTrack, { height: 7, backgroundColor: palette.border, borderRadius: 4 }]} />
      </View>
    );
  }
  return <Text style={[styles.text, fontStyle(family), { color: palette.text }]}>{label} · {LIVE_ON_ANDROID}</Text>;
}

export function ListNode({ node, ctx }: NodeProps<ListNodeType>) {
  const { data, palette, family } = ctx;
  const items = data?.[node.source]?.items.slice(0, node.maxItems) ?? [];
  return items.length ? (
    <View style={styles.list}>
      {items.map((item, index) => (
        <View key={`${item.url ?? item.title ?? "item"}-${index}`} style={[styles.listItem, { borderTopColor: palette.border }]}>
          <Text style={[styles.text, styles.itemTitle, fontStyle(family), { color: palette.text }]} numberOfLines={1}>
            {item.title ?? "Untitled"}
          </Text>
          <Text style={[styles.caption, fontStyle(family), { color: palette.muted }]} numberOfLines={1}>
            {item.repo ? `${item.repo}${item.number ? `#${item.number}` : ""}` : item.author ?? ""}
          </Text>
        </View>
      ))}
    </View>
  ) : (
    <Text style={[styles.caption, fontStyle(family), { color: palette.muted }]}>{data ? "Nothing here yet" : "Data will appear here"}</Text>
  );
}

export function StreakChartNode({ node, ctx }: NodeProps<StreakNodeType>) {
  const { data, palette, family } = ctx;
  const summary = data?.[node.source]?.contributions;
  const days = summary?.days.slice(-28) ?? [];
  const levels = [palette.border, "#0E4429", "#006D32", "#26A641", "#39D353"];
  return (
    <View style={styles.streakChart}>
      <View style={styles.streakStats}>
        <Text style={[styles.streakValue, fontStyle(family), { color: palette.accent }]}>{summary ? `${summary.currentStreak} day${summary.currentStreak === 1 ? "" : "s"}` : "–"}</Text>
        <Text style={[styles.caption, fontStyle(family), { color: palette.muted }]}>current streak · best {summary?.longestStreak ?? "–"}</Text>
      </View>
      <View style={styles.streakGrid} accessibilityLabel="Last 28 days of GitHub contributions">
        {Array.from({ length: 4 }, (_, row) => (
          <View key={row} style={styles.streakRow}>
            {Array.from({ length: 7 }, (_, column) => {
              const day = days[row * 7 + column];
              return <View key={column} style={[styles.streakCell, { backgroundColor: levels[Math.max(0, Math.min(4, day?.level ?? 0))] }]} />;
            })}
          </View>
        ))}
      </View>
      <Text style={[styles.caption, fontStyle(family), { color: palette.muted }]}>{summary ? `Past year · ${summary.total} contributions` : "Contribution data will appear here"}</Text>
    </View>
  );
}
