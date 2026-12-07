import { StyleSheet } from "react-native";

import { colors, radius, spacing, typography } from "@/theme/tokens";

export const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
  },
  drawer: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    paddingHorizontal: spacing.md,
    backgroundColor: "#0B110D",
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    borderRadius: radius.md,
  },
  rowPressed: {
    backgroundColor: colors.surface,
  },
  rowText: {
    flex: 1,
  },
  rowLabel: {
    ...typography.body,
    color: colors.text,
  },
  rowMeta: {
    ...typography.meta,
    color: colors.textSubtle,
    marginTop: 1,
  },
  spacer: {
    flex: 1,
  },
  account: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  accountAvatar: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.brandWash,
    borderWidth: 1,
    borderColor: "rgba(166, 239, 92, 0.4)",
  },
  accountInitial: {
    ...typography.label,
    color: colors.brand,
  },
});
