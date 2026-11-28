import { StyleSheet } from "react-native";

import { colors } from "@/theme/tokens";

export const PAGE_PADDING = 24;

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    height: 40,
    paddingHorizontal: PAGE_PADDING,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  skip: {
    color: colors.textMuted,
    fontSize: 15,
    fontWeight: "500",
  },
  pager: {
    flex: 1,
  },
  page: {
    paddingHorizontal: PAGE_PADDING,
    paddingBottom: 16,
  },
  footer: {
    paddingHorizontal: PAGE_PADDING,
    gap: 20,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.track,
  },
  dotActive: {
    width: 24,
    backgroundColor: colors.brand,
  },
});
