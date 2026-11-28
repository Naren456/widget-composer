import { StyleSheet } from "react-native";

import { colors } from "@/theme/tokens";

export const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: "center",
  },
  heading: {
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "700",
    letterSpacing: -0.4,
    textAlign: "center",
  },
  accent: {
    color: colors.brand,
  },
  subtitle: {
    marginTop: 10,
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 21,
    textAlign: "center",
  },
  welcomeHeader: {
    alignItems: "center",
    // The pager clips its content, so leave room for the logo's pulsing glow (up to 46px).
    marginTop: 48,
  },
  wordmark: {
    marginTop: 22,
    color: colors.text,
    fontSize: 31,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  welcomeTagline: {
    marginTop: 8,
    color: colors.textMuted,
    fontSize: 18,
    lineHeight: 24,
    textAlign: "center",
  },
  welcomeArt: {
    flex: 1,
    marginTop: 8,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  describeBody: {
    width: "100%",
    alignItems: "center",
  },
  prompt: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingLeft: 16,
    paddingRight: 12,
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.brandDeep,
    backgroundColor: "rgba(12, 22, 14, 0.9)",
    boxShadow: `0 0 20px ${colors.glow}`,
  },
  promptText: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  promptSend: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.brand,
  },
  downArrow: {
    marginVertical: 18,
  },
  customizePreview: {
    width: "100%",
    alignItems: "center",
    marginBottom: 20,
  },
  controls: {
    width: "100%",
  },
  controlGap: {
    height: 18,
  },
  homeArt: {
    width: "100%",
    alignItems: "center",
  },
  phone: {
    borderRadius: 30,
    borderWidth: 4,
    borderColor: "#3A3F44",
    borderBottomWidth: 0,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    paddingHorizontal: 12,
    paddingTop: 26,
    gap: 12,
    backgroundImage: "linear-gradient(180deg, #121A2A, #0B1018)",
    overflow: "hidden",
  },
  phoneNotch: {
    position: "absolute",
    top: 8,
    alignSelf: "center",
    width: 54,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#000",
  },
  phoneGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  phoneAppsColumn: {
    gap: 12,
  },
  phoneAppsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  appIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
  },
  steps: {
    width: "100%",
    marginTop: -40,
    padding: 16,
    gap: 14,
    borderRadius: 20,
    backgroundColor: "rgba(22, 28, 25, 0.96)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.06)",
  },
  step: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.brand,
  },
  stepNumberText: {
    color: colors.background,
    fontSize: 12,
    fontWeight: "700",
  },
  stepText: {
    color: colors.text,
    fontSize: 14,
  },
});
