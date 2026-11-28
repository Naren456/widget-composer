import { Image } from "expo-image";
import { Text, View } from "react-native";

import { LogoTile } from "@/components/ui/logo-tile";

import type { PageProps } from "./page-types";
import { styles } from "./styles";

export function WelcomePage({ width }: PageProps) {
  return (
    <View style={styles.page}>
      <View style={styles.welcomeHeader}>
        <LogoTile />
        <Text style={styles.wordmark} accessibilityRole="header">
          Widget <Text style={styles.accent}>Composer</Text>
        </Text>
        <Text style={styles.welcomeTagline}>Your ideas, on your{"\n"}home screen.</Text>
      </View>
      <Image
        source={require("@/assets/images/illustrations/widgets.png")}
        style={[styles.welcomeArt, { width: width + 32 }]}
        contentFit="contain"
        accessibilityLabel="Example widgets: clock and weather, quote, task list and countdown"
      />
    </View>
  );
}
