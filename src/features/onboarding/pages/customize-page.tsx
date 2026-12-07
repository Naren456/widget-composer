import { View } from "react-native";

import {
  ControlLabel,
  WidgetColorSelector,
  WidgetSizeSelector,
  WidgetStyleSelector,
} from "@/features/widgets/components/widget-controls";
import { ClockWidget } from "@/features/widgets/components/preview/previews";
import { useWidgetAppearance } from "@/features/widgets/hooks/use-widget-appearance";

import type { PageProps } from "./page-types";
import { Heading, Sparkle } from "./shared";
import { styles } from "./styles";

export function CustomizePage({ width }: PageProps) {
  const appearance = useWidgetAppearance();
  const previewWidth = Math.min(width * 0.7, 240) * appearance.size.previewScale;

  return (
    <View style={styles.page}>
      <Heading
        parts={[{ text: "Customize", accent: true }, { text: "\nyour style" }]}
        subtitle={"Change colors, fonts, backgrounds\nand make it truly yours."}
      />
      <View style={styles.customizePreview}>
        <ClockWidget width={previewWidth} theme={appearance.theme} />
        <Sparkle size={14} style={{ left: 4, top: 30 }} />
        <Sparkle size={10} style={{ right: 6, top: 70 }} />
      </View>

      <View style={styles.controls}>
        <ControlLabel>Style</ControlLabel>
        <WidgetStyleSelector value={appearance.styleId} onChange={appearance.setStyleId} />

        <View style={styles.controlGap} />
        <ControlLabel>Color theme</ControlLabel>
        <WidgetColorSelector value={appearance.colorId} onChange={appearance.setColorId} disabled={!appearance.colorsEnabled} />

        <View style={styles.controlGap} />
        <ControlLabel>Widget size</ControlLabel>
        <WidgetSizeSelector value={appearance.sizeId} onChange={appearance.setSizeId} />
      </View>
    </View>
  );
}
