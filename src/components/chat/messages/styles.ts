import { StyleSheet } from "react-native";

import { colors, radius, spacing, typography } from "@/theme/tokens";

/** Styles shared by the chat message variants. */
export const styles = StyleSheet.create({
  userRow: {
    alignItems: "flex-end",
  },
  userBubble: {
    maxWidth: "82%",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 22,
    borderBottomRightRadius: 6,
    backgroundColor: "#1C241F",
    gap: 6,
  },
  userLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  userLinkText: {
    ...typography.meta,
    color: colors.brand,
  },
  userText: {
    ...typography.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
  },
  userReferenceImage: { width: 180, height: 128, borderRadius: radius.md, marginTop: spacing.xs },
  assistantRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: "rgba(150, 255, 120, 0.28)",
  },
  avatarLogo: {
    width: 18,
    height: 17,
  },
  assistantBody: {
    flex: 1,
    paddingTop: 4,
  },
  generatedBody: {
    flex: 1,
    gap: spacing.md,
    paddingTop: 4,
  },
  assistantText: {
    ...typography.body,
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
  },
  transparencyToggle: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.md, backgroundColor: colors.surface },
  transparencyText: { ...typography.body, color: colors.text, fontSize: 13 },
  transparencyValue: { ...typography.meta, color: colors.textMuted },
  transparencyEnabled: { color: colors.brand },
  pending: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  pendingText: {
    ...typography.body,
    color: colors.textMuted,
  },
  link: {
    color: colors.brand,
    textDecorationLine: "underline",
  },
  addButton: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.brand,
  },
  addButtonDisabled: { opacity: 0.55 },
  addButtonPressed: { opacity: 0.8 },
  addButtonText: { color: colors.background, fontSize: 14, fontWeight: "700" },
  placementText: { ...typography.meta, color: colors.textMuted, lineHeight: 18 },
  placementError: { color: "#FF9A8F" },
  reviewCard: { gap: 5, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  reviewScore: { ...typography.meta, color: colors.brand, fontWeight: "700" },
  reviewText: { ...typography.meta, color: colors.textMuted, lineHeight: 18 },
  reviewError: { ...typography.meta, color: "#FF9A8F" },
  dataError: { ...typography.meta, color: "#FF9A8F", lineHeight: 18 },
  reviewButton: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: spacing.sm, paddingVertical: spacing.sm },
  reviewButtonText: { ...typography.meta, color: colors.brand, fontWeight: "700" },
});
