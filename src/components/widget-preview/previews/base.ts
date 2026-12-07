import { Platform, type ViewStyle } from "react-native";

/*
 * Every preview is designed at BASE width and scales its sizes from the `width` prop.
 * Content comes from props; date, time, countdown and greeting are computed live, so
 * nothing on a card claims data it does not have.
 */
export const BASE = 150;

export const serif = Platform.select({ ios: "Georgia", default: "serif" });

export type PreviewProps = {
  width: number;
  style?: ViewStyle;
};

/** Mixes a #RRGGBB color toward white (amount > 0) or black (amount < 0). */
export function shade(hex: string, amount: number): string {
  const target = amount > 0 ? 255 : 0;
  const t = Math.abs(amount);
  const channel = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16);
    return Math.round(c + (target - c) * t)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${channel(1)}${channel(3)}${channel(5)}`;
}
