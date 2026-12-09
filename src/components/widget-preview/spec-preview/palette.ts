import { Platform } from "react-native";

import type { WidgetPalette, WidgetSpec } from "@/client/api";

export type Palette = WidgetPalette;

export type WidgetFont = NonNullable<WidgetSpec["presentation"]["fontFamily"]>;

/** Maps a spec font family to the closest platform font. */
export function fontStyle(font: WidgetFont | undefined) {
  if (font === "serif") return { fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia, serif" }) };
  if (font === "monospace") return { fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }) };
  return undefined;
}

/** Resolves the Material (or MUI) palette for a spec, with any custom palette applied last. */
export function paletteFor(
  theme: WidgetSpec["presentation"]["theme"],
  system: "light" | "dark" | null,
  custom?: WidgetPalette,
  themeVariant?: WidgetSpec["presentation"]["themeVariant"],
): Palette {
  const dark = theme === "dark" || (theme === "system" && system !== "light");
  const isMui = themeVariant?.startsWith("mui");
  const muiDark = themeVariant === "mui-dark";

  const base = isMui
    ? muiDark
      ? {
          background: "#121212",
          surface: "#1E1E1E",
          text: "#FFFFFF",
          muted: "#B0B0B0",
          accent: "#BB86FC",
          border: "#424242",
        }
      : {
          background: "#F5F5F5",
          surface: "#FFFFFF",
          text: "#212121",
          muted: "#757575",
          accent: "#6750A4",
          border: "#B0B0B0",
        }
    : dark
      ? { background: "#141218", surface: "#211F26", text: "#E6E1E5", muted: "#CAC4D0", accent: "#D0BCFF", border: "#938F99" }
      : { background: "#FEF7FF", surface: "#F7F2FA", text: "#1D1B20", muted: "#49454F", accent: "#6750A4", border: "#79747E" };

  return {
    ...base,
    ...custom,
  };
}

/** Picks black or white text for a background color using WCAG relative luminance. */
export function onAccent(accent: string): string {
  const channels = [1, 3, 5].map((offset) => {
    const channel = Number.parseInt(accent.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  return luminance > 0.179 ? "#1D1B20" : "#FFFFFF";
}
