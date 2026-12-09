import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, StyleSheet, Text, useColorScheme, View } from "react-native";

import type { WidgetDataMap, WidgetSpec } from "@/client/api";

import { NodePreview } from "./nodes";
import { fontStyle, paletteFor } from "./palette";
import { styles } from "./styles";

type Props = {
  spec: WidgetSpec;
  data: WidgetDataMap | null;
  sample?: boolean;
  transparentBackground?: boolean;
};

/** In-app preview of the same versioned WidgetSpec consumed by the Android Glance renderer. */
export function SpecPreview({ spec, data, sample = false, transparentBackground = false }: Props) {
  const palette = paletteFor(spec.presentation.theme, useColorScheme(), spec.presentation.palette, spec.presentation.themeVariant);
  const family = spec.presentation.fontFamily ?? "sans";
  const hasGithubSource = spec.dataSources.some((source) => source.connector === "github");

  // News sources page one story at a time so the preview matches the on-device pager.
  const newsSourceId = spec.dataSources.find((source) => source.connector === "news")?.id;
  const newsData = newsSourceId ? data?.[newsSourceId] : undefined;
  const newsItems = newsData?.items.slice(0, 5) ?? [];
  const [newsPage, setNewsPage] = useState(0);
  const activeNewsPage = newsItems.length > 0 ? ((newsPage % newsItems.length) + newsItems.length) % newsItems.length : 0;
  const slideData = newsSourceId && newsData && newsItems.length > 0
    ? { ...data, [newsSourceId]: { ...newsData, count: 1, items: [newsItems[activeNewsPage]] } }
    : data;

  const background = spec.presentation.backgroundImageAssetId
    ? data?.[`asset_${spec.presentation.backgroundImageAssetId}`]?.items[0]
    : undefined;

  return (
    <View style={[styles.card, transparentBackground ? styles.transparentCard : { backgroundColor: palette.background, borderColor: palette.border }]}>
      {!transparentBackground && background?.imageData && (
        <Image
          source={{ uri: `data:${background.imageMimeType ?? "image/jpeg"};base64,${background.imageData}` }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          accessibilityLabel="Widget background image"
        />
      )}
      <View style={styles.header}>
        <View style={[styles.accentMark, { backgroundColor: palette.accent }]} />
        <Text style={[styles.name, fontStyle(family), { color: palette.text }]} numberOfLines={1}>{spec.name}</Text>
      </View>
      <NodePreview node={spec.root} ctx={{ data: slideData, palette, family }} root transparentBackground={transparentBackground} />
      {newsItems.length > 1 && (
        <View style={[styles.newsPager, { borderTopColor: palette.border }]}>
          <Text style={[styles.caption, fontStyle(family), { color: palette.muted }]} numberOfLines={1}>
            {newsItems[activeNewsPage]?.sourceName ?? "Latest news"} · {activeNewsPage + 1} of {newsItems.length}
          </Text>
          <View style={styles.newsControls}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous news story"
              hitSlop={8}
              onPress={() => setNewsPage((page) => (page - 1 + newsItems.length) % newsItems.length)}
              style={[styles.newsControl, { backgroundColor: palette.surface }]}
            >
              <Text style={[styles.newsControlLabel, { color: palette.text }]}>‹</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next news story"
              hitSlop={8}
              onPress={() => setNewsPage((page) => (page + 1) % newsItems.length)}
              style={[styles.newsControl, { backgroundColor: palette.surface }]}
            >
              <Text style={[styles.newsControlLabel, { color: palette.text }]}>›</Text>
            </Pressable>
          </View>
        </View>
      )}
      {sample && hasGithubSource && <Text style={[styles.sample, { color: palette.muted }]}>Sample GitHub data · connect GitHub for live updates</Text>}
    </View>
  );
}
