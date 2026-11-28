/* Generated from the backend WidgetSpec Zod schema. Do not edit by hand. */
export const WIDGET_CONTRACT_VERSION = 12 as const;
export const WIDGET_CONTRACT_SHA256 = "a64297f1016c61d9125bad712264a65957bc8531dd111a7a46a70125660f5db3" as const;
export type _Schema0 =
  | {
      type: "column" | "row";
      gap?: number;
      gapRole?: "none" | "extraSmall" | "small" | "medium" | "large" | "extraLarge" | "extraExtraLarge";
      surface?: boolean;
      radiusDp?: number;
      shapeRole?: "extraSmall" | "small" | "medium" | "large" | "extraLarge" | "full";
      paddingDp?: number;
      paddingRole?: "none" | "extraSmall" | "small" | "medium" | "large" | "extraLarge" | "extraExtraLarge";
      /**
       * @minItems 1
       * @maxItems 12
       */
      children: _Schema0[];
    }
  | {
      type: "text";
      text: string;
      style?: "title" | "body" | "caption";
      typographyRole?: "display" | "headline" | "title" | "body" | "label" | "numeral";
      fontSizeDp?: number;
      weight?: "normal" | "medium" | "bold";
      colorToken?: "text" | "muted" | "accent";
      colorRole?:
        | "primary"
        | "onPrimary"
        | "primaryContainer"
        | "onPrimaryContainer"
        | "secondary"
        | "onSecondary"
        | "secondaryContainer"
        | "onSecondaryContainer"
        | "tertiary"
        | "onTertiary"
        | "tertiaryContainer"
        | "onTertiaryContainer"
        | "background"
        | "onBackground"
        | "surface"
        | "onSurface"
        | "surfaceVariant"
        | "onSurfaceVariant"
        | "outline"
        | "outlineVariant"
        | "error"
        | "onError";
    }
  | {
      type: "image";
      source: string;
      alt?: string;
      imagePrompt?: string;
      widthDp?: number;
      heightDp?: number;
      fit?: "cover" | "contain";
      radiusDp?: number;
      shapeRole?: "extraSmall" | "small" | "medium" | "large" | "extraLarge" | "full";
    }
  | {
      type: "link";
      label: string;
      urlBinding: string;
    }
  | {
      type: "clock";
      format: "12_hour" | "24_hour";
      showDate?: boolean;
      showSeconds?: boolean;
    }
  | {
      type: "metric";
      label: string;
      valueBinding: string;
    }
  | {
      type: "progress";
      label?: string;
      valueBinding: string;
      maxValue: number;
      widthDp?: number;
      heightDp?: number;
    }
  | {
      type: "device_info";
      metric:
        | "battery_level"
        | "battery_status"
        | "battery_health"
        | "bluetooth_status"
        | "wifi_status"
        | "network_type"
        | "storage_free"
        | "storage_used_percent"
        | "power_saver"
        | "device_model"
        | "android_version";
      label?: string;
      display?: "text" | "metric" | "progress";
    }
  | {
      type: "list";
      source: string;
      maxItems: number;
    }
  | {
      type: "streak_chart";
      source: string;
    }
  | {
      type: "divider";
    }
  | {
      type: "spacer";
      sizeDp: number;
      sizeRole?: "none" | "extraSmall" | "small" | "medium" | "large" | "extraLarge" | "extraExtraLarge";
    }
  | {
      type: "button";
      label: string;
      action:
        | {
            type: "open_url";
            urlBinding: string;
          }
        | {
            type: "open_app";
            screen: "widget_details";
          }
        | {
            type: "refresh";
          }
        | {
            type: "lock_screen";
          };
    }
  | {
      type: "toggle";
      label: string;
      isOn: boolean;
      valueBinding: string;
    }
  | {
      type: "slider";
      label: string;
      minValue: number;
      maxValue: number;
      step?: number;
      valueBinding: string;
    }
  | {
      type: "chip";
      label: string;
      isSelected: boolean;
      valueBinding: string;
    }
  | {
      type: "shape";
      shape: "circle" | "square" | "rounded_rectangle" | "pill" | "line";
      colorToken?: "background" | "surface" | "text" | "muted" | "accent" | "border";
      widthDp: number;
      heightDp: number;
    }
  | {
      type: "badge";
      label: string;
      tone: "neutral" | "info" | "success" | "warning" | "danger";
    };

/**
 * Declarative, versioned WidgetComposer component tree.
 */
export interface WidgetSpec {
  schemaVersion: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  name: string;
  presentation: {
    theme: "light" | "dark" | "system";
    fontFamily?: "sans" | "serif" | "monospace";
    themeVariant?: "mui-light" | "mui-dark" | "light" | "dark";
    palette?: {
      background: string;
      surface: string;
      text: string;
      muted: string;
      accent: string;
      border: string;
    };
    designSystem?: "material3-expressive";
    seedColor?: string;
    colorSchemes?: {
      light: {
        primary: string;
        onPrimary: string;
        primaryContainer: string;
        onPrimaryContainer: string;
        secondary: string;
        onSecondary: string;
        secondaryContainer: string;
        onSecondaryContainer: string;
        tertiary: string;
        onTertiary: string;
        tertiaryContainer: string;
        onTertiaryContainer: string;
        background: string;
        onBackground: string;
        surface: string;
        onSurface: string;
        surfaceVariant: string;
        onSurfaceVariant: string;
        outline: string;
        outlineVariant: string;
        error: string;
        onError: string;
      };
      dark: {
        primary: string;
        onPrimary: string;
        primaryContainer: string;
        onPrimaryContainer: string;
        secondary: string;
        onSecondary: string;
        secondaryContainer: string;
        onSecondaryContainer: string;
        tertiary: string;
        onTertiary: string;
        tertiaryContainer: string;
        onTertiaryContainer: string;
        background: string;
        onBackground: string;
        surface: string;
        onSurface: string;
        surfaceVariant: string;
        onSurfaceVariant: string;
        outline: string;
        outlineVariant: string;
        error: string;
        onError: string;
      };
    };
    refreshMinutes: number;
    backgroundImageAssetId?: string;
    minWidthDp?: number;
    minHeightDp?: number;
  };
  /**
   * @maxItems 3
   */
  dataSources: (
    | {
        id: string;
        connector: "github";
        query: "assigned_issues" | "open_pull_requests" | "review_requests" | "contribution_streak";
        user?: string;
      }
    | {
        id: string;
        connector: "website";
        query: "page";
        url: string;
      }
    | {
        id: string;
        connector: "news";
        query: "latest_items";
        url: string;
      }
  )[];
  root: _Schema0;
}
export type WidgetNode = WidgetSpec["root"];
export type WidgetPalette = NonNullable<WidgetSpec["presentation"]["palette"]>;
export type WidgetAction = Extract<WidgetNode, { type: "button" }>["action"];
