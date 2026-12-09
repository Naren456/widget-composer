import type { WidgetSpec } from "@/client/api";

type WidgetPalette = NonNullable<WidgetSpec["presentation"]["palette"]>;
type WidgetColorSchemes = NonNullable<WidgetSpec["presentation"]["colorSchemes"]>;

export type PrebuiltWidgetTemplate = {
  id: string;
  title: string;
  category: "Essentials" | "Device" | "News";
  description: string;
  requirement: string;
  spec: WidgetSpec;
};

function colorSchemes(palette: WidgetPalette): WidgetColorSchemes {
  const scheme = {
    primary: palette.accent,
    onPrimary: "#FFFFFF",
    primaryContainer: palette.surface,
    onPrimaryContainer: palette.text,
    secondary: palette.muted,
    onSecondary: palette.background,
    secondaryContainer: palette.surface,
    onSecondaryContainer: palette.text,
    tertiary: palette.accent,
    onTertiary: "#FFFFFF",
    tertiaryContainer: palette.surface,
    onTertiaryContainer: palette.text,
    background: palette.background,
    onBackground: palette.text,
    surface: palette.surface,
    onSurface: palette.text,
    surfaceVariant: palette.surface,
    onSurfaceVariant: palette.muted,
    outline: palette.border,
    outlineVariant: palette.border,
    error: "#B3261E",
    onError: "#FFFFFF",
  };

  return { light: scheme, dark: scheme };
}

function makeSpec(
  name: string,
  theme: "light" | "dark",
  palette: WidgetPalette,
  root: WidgetSpec["root"],
  dataSources: WidgetSpec["dataSources"] = [],
  fontFamily: NonNullable<WidgetSpec["presentation"]["fontFamily"]> = "sans",
): WidgetSpec {
  return {
    schemaVersion: 12,
    name,
    presentation: {
      theme,
      fontFamily,
      palette,
      designSystem: "material3-expressive",
      colorSchemes: colorSchemes(palette),
      refreshMinutes: 60,
    },
    dataSources,
    root,
  };
}

const clockPalette: WidgetPalette = {
  background: "#101B2B",
  surface: "#1A2A40",
  text: "#F4F7FB",
  muted: "#AAB7C8",
  accent: "#8DCBFF",
  border: "#34465E",
};

const batteryPalette: WidgetPalette = {
  background: "#101B16",
  surface: "#192A20",
  text: "#F3F7F1",
  muted: "#AAB9AC",
  accent: "#B8E986",
  border: "#324839",
};

const devicePalette: WidgetPalette = {
  background: "#171A24",
  surface: "#232938",
  text: "#F4F5FA",
  muted: "#ADB4C5",
  accent: "#B8A5FF",
  border: "#3A4358",
};

const newsPalette: WidgetPalette = {
  background: "#F6F2E9",
  surface: "#FFFCF5",
  text: "#28251F",
  muted: "#746C60",
  accent: "#B34A2C",
  border: "#E8DFCF",
};

/** Concrete, versioned WidgetSpecs. These can be saved and rendered without AI generation. */
export const PREBUILT_WIDGETS: readonly PrebuiltWidgetTemplate[] = [
  {
    id: "local-clock",
    title: "Local clock",
    category: "Essentials",
    description: "A clean 24-hour clock with the current date.",
    requirement: "Uses the device clock. No account connection needed.",
    spec: makeSpec(
      "Local clock",
      "dark",
      clockPalette,
      {
        type: "column",
        surface: true,
        radiusDp: 20,
        paddingDp: 14,
        gap: 8,
        children: [
          { type: "text", text: "YOUR LOCAL TIME", style: "caption", colorToken: "muted" },
          { type: "clock", format: "24_hour", showDate: true, showSeconds: false },
        ],
      },
      [],
      "monospace",
    ),
  },
  {
    id: "battery-power",
    title: "Battery & power",
    category: "Device",
    description: "Battery level, charging state, and Battery Saver status.",
    requirement: "Live device metrics are shown on Android.",
    spec: makeSpec(
      "Battery & power",
      "dark",
      batteryPalette,
      {
        type: "column",
        surface: true,
        radiusDp: 20,
        paddingDp: 14,
        gap: 10,
        children: [
          { type: "text", text: "POWER STATUS", style: "caption", colorToken: "muted" },
          { type: "device_info", metric: "battery_level", label: "Battery", display: "progress" },
          { type: "divider" },
          { type: "device_info", metric: "battery_status", label: "Charging", display: "text" },
          { type: "device_info", metric: "power_saver", label: "Battery Saver", display: "text" },
        ],
      },
    ),
  },
  {
    id: "device-snapshot",
    title: "Device snapshot",
    category: "Device",
    description: "A glanceable summary of network, storage, and Android version.",
    requirement: "Live device metrics are shown on Android.",
    spec: makeSpec(
      "Device snapshot",
      "dark",
      devicePalette,
      {
        type: "column",
        surface: true,
        radiusDp: 20,
        paddingDp: 14,
        gap: 9,
        children: [
          { type: "text", text: "DEVICE OVERVIEW", style: "caption", colorToken: "muted" },
          { type: "device_info", metric: "wifi_status", label: "Wi-Fi", display: "text" },
          { type: "device_info", metric: "network_type", label: "Network", display: "text" },
          { type: "device_info", metric: "storage_free", label: "Free storage", display: "text" },
          { type: "device_info", metric: "android_version", label: "Android", display: "text" },
        ],
      },
    ),
  },
  {
    id: "hacker-news",
    title: "Hacker News",
    category: "News",
    description: "The latest community stories in a compact editorial card.",
    requirement: "Fetches public headlines from news.ycombinator.com.",
    spec: makeSpec(
      "Hacker News",
      "light",
      newsPalette,
      {
        type: "column",
        surface: true,
        radiusDp: 20,
        paddingDp: 12,
        gap: 8,
        children: [
          {
            type: "row",
            gap: 8,
            children: [
              { type: "badge", label: "HEADLINES", tone: "info" },
              { type: "text", text: "Hacker News", style: "title" },
            ],
          },
          { type: "text", text: "Latest stories", style: "caption", colorToken: "muted" },
          { type: "list", source: "hacker_news", maxItems: 3 },
        ],
      },
      [{ id: "hacker_news", connector: "news", query: "latest_items", url: "https://news.ycombinator.com" }],
    ),
  },
];
