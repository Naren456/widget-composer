import { StyleSheet } from "react-native";

import { colors } from "@/theme/tokens";

import { serif } from "./base";

/** Shared card styles for the illustrative previews on the onboarding screens. */
export const styles = StyleSheet.create({
  card: {
    overflow: "hidden",
  },
  glass: {
    backgroundImage: "linear-gradient(160deg, rgba(28, 52, 32, 0.96), rgba(6, 14, 9, 0.96))",
    borderWidth: 1,
    borderColor: "rgba(150, 255, 120, 0.32)",
    boxShadow: `0 0 16px ${colors.glow}`,
  },
  paper: {
    justifyContent: "center",
    backgroundImage: "linear-gradient(135deg, #EEE9D9, #D4CEBA)",
  },
  violet: {
    justifyContent: "space-between",
    backgroundImage: "linear-gradient(135deg, #6F5EF2, #3A2FB6)",
    borderWidth: 1,
    borderColor: "rgba(170, 160, 255, 0.45)",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  clockCard: {
    borderWidth: 1.5,
    justifyContent: "space-between",
  },
  photoLegibility: {
    backgroundImage: "linear-gradient(90deg, rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 0) 70%)",
  },
  streak: {
    position: "absolute",
    height: 70,
    backgroundImage:
      "linear-gradient(180deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.09) 50%, rgba(255, 255, 255, 0))",
    transform: [{ rotate: "-28deg" }],
  },
  noShadow: {
    textShadowColor: "transparent",
  },
  clockDate: {
    color: "#E4EAE5",
    fontWeight: "500",
    letterSpacing: 0.3,
  },
  clockTime: {
    color: colors.text,
    fontWeight: "600",
    letterSpacing: -0.5,
    fontVariant: ["tabular-nums"],
    textShadowColor: "rgba(0, 0, 0, 0.6)",
    textShadowRadius: 6,
  },
  weatherTemp: {
    color: colors.text,
    fontWeight: "700",
  },
  weatherCity: {
    color: "#D9E2DA",
  },
  quoteText: {
    color: "#2B2A24",
    fontFamily: serif,
  },
  quoteDash: {
    height: 1,
    backgroundColor: "#2B2A24",
  },
  photoShade: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundImage: "linear-gradient(180deg, rgba(10, 16, 30, 0) 35%, rgba(10, 16, 30, 0.75))",
  },
  mountainText: {
    color: "#E6E9F0",
    fontFamily: serif,
  },
  morningText: {
    color: "#2E2A22",
    fontWeight: "500",
  },
  countdownTitle: {
    flex: 1,
    color: colors.text,
    fontWeight: "500",
  },
  countdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  countdownPart: {
    alignItems: "center",
  },
  countdownValue: {
    color: colors.text,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  countdownUnit: {
    color: "#E2DEFF",
    letterSpacing: 0.3,
  },
  taskHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  taskTitle: {
    color: colors.text,
    fontWeight: "600",
  },
  taskCount: {
    color: colors.textMuted,
  },
  checkCircle: {
    borderColor: colors.brandDeep,
    alignItems: "center",
    justifyContent: "center",
  },
  checkCircleDone: {
    backgroundColor: colors.brandDeep,
  },
  taskLabel: {
    color: "#E7ECE8",
  },
});
