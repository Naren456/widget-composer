import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

import { useNow } from "@/hooks/use-now";
import { greeting } from "@/utils/time";

import { BASE, type PreviewProps } from "./base";
import { styles } from "./styles";

/** Paper-backed quote card with a botanical illustration. */
export function QuoteWidget({ width, style, text }: PreviewProps & { text: string }) {
  const u = width / BASE;
  return (
    <View
      style={[
        styles.card,
        styles.paper,
        { width, height: 120 * u, borderRadius: 20 * u, paddingLeft: 13 * u },
        style,
      ]}
    >
      <Image
        source={require("@/assets/images/widget-photos/leaves.png")}
        style={{ position: "absolute", right: -4 * u, top: -4 * u, width: 66 * u, height: 128 * u }}
        contentFit="contain"
      />
      <Text style={[styles.quoteText, { fontSize: 11.5 * u, lineHeight: 15 * u }]}>
        {text}
      </Text>
      <View style={[styles.quoteDash, { width: 8 * u, marginTop: 6 * u }]} />
    </View>
  );
}

/** Full-bleed photo card with a legibility gradient behind the text. */
export function MountainWidget({ width, style, text }: PreviewProps & { text: string }) {
  const u = width / BASE;
  return (
    <View style={[styles.card, { width, height: 120 * u, borderRadius: 20 * u }, style]}>
      <Image
        source={require("@/assets/images/widget-photos/mountain.jpg")}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
      />
      <View style={[styles.photoShade, { padding: 13 * u }]}>
        <Text style={[styles.mountainText, { fontSize: 11 * u, lineHeight: 15 * u }]}>
          {text}
        </Text>
      </View>
    </View>
  );
}

/** Greets for the current time of day unless given its own text. */
export function MorningWidget({ width, style, text }: PreviewProps & { text?: string }) {
  const u = width / BASE;
  const now = useNow();
  return (
    <View style={[styles.card, { width, height: 120 * u, borderRadius: 20 * u }, style]}>
      <Image
        source={require("@/assets/images/widget-photos/morning.jpg")}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
      />
      <Text style={[styles.morningText, { fontSize: 17 * u, lineHeight: 20 * u, margin: 14 * u }]}>
        {text ?? greeting(now).replace(" ", "\n")}
      </Text>
    </View>
  );
}
