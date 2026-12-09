import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SymbolView } from "expo-symbols";

import { previewData, type WidgetDataMap } from "@/client/api";
import { SpecPreview } from "@/components/widget-preview/spec-preview";
import { Screen } from "@/components/ui/screen";
import { addToHomeScreen } from "@/features/home-screen/home-screen-widgets";
import { PREBUILT_WIDGETS, type PrebuiltWidgetTemplate } from "@/features/prebuilt-widgets";
import { colors, radius, spacing, typography } from "@/theme/tokens";
import { homeScreenWidgets } from "../../modules/widget-runtime";

export default function TemplatesScreen() {
  const [addingId, setAddingId] = useState<string | null>(null);
  const [previewDataById, setPreviewDataById] = useState<Record<string, { data: WidgetDataMap; sample: boolean }>>({});

  useEffect(() => {
    let active = true;
    const connectedTemplates = PREBUILT_WIDGETS.filter((template) => template.spec.dataSources.length > 0);
    void Promise.all(connectedTemplates.map(async (template) => {
      const result = await previewData(template.spec);
      if (active && result.ok) {
        setPreviewDataById((current) => ({ ...current, [template.id]: { data: result.data.data, sample: result.data.sample } }));
      }
    }));
    return () => {
      active = false;
    };
  }, []);

  const addTemplate = async (template: PrebuiltWidgetTemplate) => {
    if (addingId) return;
    if (Platform.OS !== "android" || !homeScreenWidgets) {
      Alert.alert("Android widget unavailable", "Prebuilt home-screen widgets require an Android build with the native widget runtime.");
      return;
    }

    setAddingId(template.id);
    try {
      const cachedPreview = previewDataById[template.id];
      const outcome = await addToHomeScreen(
        template.spec,
        undefined,
        cachedPreview ? { data: cachedPreview.data, sample: cachedPreview.sample } : undefined,
      );

      switch (outcome.kind) {
        case "prompted":
          Alert.alert("Widget ready", "Android opened the Add widget prompt. Follow the launcher steps to place it on your home screen.");
          break;
        case "manual":
          Alert.alert("Widget saved", "Your launcher did not open the pin prompt. Add WidgetComposer from the Android home-screen widget picker.");
          break;
        case "unsupported":
          Alert.alert("Widget unavailable", "This Android build does not include the native widget runtime.");
          break;
        case "failed":
          Alert.alert("Couldn't add widget", outcome.message);
          break;
        case "updated":
          Alert.alert("Widget updated", "The widget has been updated.");
          break;
      }
    } catch (error) {
      Alert.alert("Couldn't add widget", error instanceof Error ? error.message : "An unexpected error occurred.");
    } finally {
      setAddingId(null);
    }
  };

  return (
    <Screen insetTop={spacing.xs} safeBottom>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={10}
          style={styles.backButton}
        >
          <SymbolView name={{ ios: "chevron.left", android: "arrow_back", web: "arrow_back" }} tintColor={colors.text} size={22} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.title}>Prebuilt widgets</Text>
          <Text style={styles.subtitle}>Useful widgets, ready to add.</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.intro}>
          <Text style={styles.introTitle}>Start with a working widget</Text>
          <Text style={styles.introBody}>
            These are real WidgetSpecs, not prompt suggestions. Choose one to save it and open Android's home-screen placement flow.
          </Text>
        </View>

        {PREBUILT_WIDGETS.map((template) => {
          const isAdding = addingId === template.id;
          const isAndroidAvailable = Platform.OS === "android" && Boolean(homeScreenWidgets);
          return (
            <View key={template.id} style={styles.templateCard}>
              <View style={styles.cardHeading}>
                <View style={styles.cardTitleGroup}>
                  <Text style={styles.category}>{template.category.toUpperCase()}</Text>
                  <Text style={styles.cardTitle}>{template.title}</Text>
                  <Text style={styles.description}>{template.description}</Text>
                </View>
              </View>

              <SpecPreview spec={template.spec} data={previewDataById[template.id]?.data ?? null} />

              <Text style={styles.requirement}>{template.requirement}</Text>
              <Pressable
                onPress={() => void addTemplate(template)}
                disabled={Boolean(addingId) || !isAndroidAvailable}
                accessibilityRole="button"
                accessibilityState={{ disabled: Boolean(addingId) || !isAndroidAvailable, busy: isAdding }}
                style={({ pressed }) => [
                  styles.addButton,
                  (!isAndroidAvailable || Boolean(addingId)) && styles.addButtonDisabled,
                  pressed && isAndroidAvailable && !addingId && styles.addButtonPressed,
                ]}
              >
                <Text style={styles.addButtonText}>
                  {isAdding ? "Adding…" : isAndroidAvailable ? "Add to home screen" : "Android required"}
                </Text>
                {!isAdding && isAndroidAvailable && (
                  <SymbolView name={{ ios: "plus", android: "add", web: "add" }} tintColor={colors.background} size={18} />
                )}
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
  },
  headerText: { flex: 1 },
  title: { ...typography.heading, color: colors.text },
  subtitle: { ...typography.meta, color: colors.textMuted, marginTop: 2 },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  intro: { gap: spacing.xs },
  introTitle: { ...typography.title, fontSize: 24, lineHeight: 30, color: colors.text },
  introBody: { ...typography.body, color: colors.textMuted },
  templateCard: {
    padding: spacing.md,
    gap: spacing.md,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardHeading: { flexDirection: "row", alignItems: "flex-start" },
  cardTitleGroup: { flex: 1, gap: 4 },
  category: { ...typography.meta, color: colors.brand, letterSpacing: 0.8, fontSize: 10 },
  cardTitle: { ...typography.label, color: colors.text, fontSize: 17 },
  description: { ...typography.body, color: colors.textMuted, fontSize: 13 },
  requirement: { ...typography.meta, color: colors.textSubtle },
  addButton: {
    minHeight: 46,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: colors.brand,
  },
  addButtonDisabled: { opacity: 0.42 },
  addButtonPressed: { opacity: 0.82 },
  addButtonText: { color: colors.background, fontSize: 14, fontWeight: "700" },
});
