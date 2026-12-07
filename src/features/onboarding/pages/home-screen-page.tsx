import { Text, View } from "react-native";

import { ClockWidget } from "@/features/widgets/components/preview/previews";

import type { PageProps } from "./page-types";
import { Heading, Sparkle } from "./shared";
import { styles } from "./styles";

const steps = ["Long press on home screen", "Tap on Widgets", "Find WidgetComposer", "Add your widget"];

export function HomeScreenPage({ width }: PageProps) {
  const phoneWidth = Math.min(width * 0.58, 210);

  return (
    <View style={styles.page}>
      <Heading
        parts={[{ text: "Add to your\n" }, { text: "home screen", accent: true }]}
        subtitle={"In just a few taps, add your\nwidget to the home screen\nand enjoy it every day."}
      />
      <View style={styles.homeArt}>
        <View style={[styles.phone, { width: phoneWidth, height: phoneWidth * 1.2 }]}>
          <View style={styles.phoneNotch} />
          <View style={styles.phoneGrid}>
            <View style={styles.phoneAppsColumn}>
              <View style={styles.appIcon} />
              <View style={styles.appIcon} />
            </View>
            <ClockWidget width={phoneWidth * 0.58} />
          </View>
          <View style={styles.phoneAppsRow}>
            {[0, 1, 2, 3].map((index) => <View key={index} style={styles.appIcon} />)}
          </View>
        </View>
        <Sparkle size={22} style={{ right: 8, top: -6 }} />
        <Sparkle size={12} style={{ right: 0, top: 26 }} />
        <Sparkle size={12} style={{ right: 0, top: 26 }} />

        <View style={styles.steps}>
          {steps.map((step, index) => (
            <View key={step} style={styles.step}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
