import { StyleSheet } from "react-native";

import { colors, radius, spacing, typography } from "@/theme/tokens";

export const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  refreshNotice: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.xs,
    color: colors.textSubtle,
    fontSize: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.3,
    color: colors.text,
  },
  accent: {
    color: colors.brand,
  },
  thread: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.xl,
  },
  threadEmpty: {
    flexGrow: 1,
    justifyContent: "center",
  },
  suggestionsBar: {
    flexGrow: 0,
  },
  suggestions: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  suggestion: {
    width: 170,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  suggestionTitle: {
    ...typography.label,
    color: colors.text,
  },
  suggestionBody: {
    ...typography.meta,
    color: colors.textMuted,
    marginTop: 2,
  },
  composer: {
    paddingHorizontal: spacing.md,
  },
  pressed: {
    opacity: 0.85,
  },
});
