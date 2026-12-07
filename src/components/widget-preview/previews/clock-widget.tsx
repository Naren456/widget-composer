import { Image } from "expo-image";
import { useId } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";

import { useNow } from "@/hooks/use-now";
import { type ClockTheme, clockThemes, type ClockThemeName } from "@/theme/clock-themes";
import { colors } from "@/theme/tokens";
import { widgetDate, widgetTime } from "@/utils/time";

import { BASE, type PreviewProps, shade } from "./base";
import { styles } from "./styles";

/** Weather is shown only when a caller has real readings to pass in. */
export type WeatherReading = { icon: string; temperature: string; place: string };

export function ClockWidget({
  width,
  style,
  theme = "default",
  weather,
}: PreviewProps & { theme?: ClockThemeName; weather?: WeatherReading }) {
  const t: ClockTheme = clockThemes[theme];
  const now = useNow();
  const u = width / BASE;
  const text = t.light ? "#18202C" : colors.text;
  const subText = t.light ? "#3A4454" : "#E4EAE5";
  // Gradient ids are document-global on web, so each instance needs its own.
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <View
      style={[
        styles.card,
        styles.clockCard,
        {
          width,
          height: 100 * u,
          borderRadius: 18 * u,
          paddingHorizontal: 14 * u,
          paddingVertical: 12 * u,
          borderColor: t.border,
          backgroundImage: `linear-gradient(150deg, ${t.background[0]}, ${t.background[1]})`,
          boxShadow: `0 0 ${20 * u}px ${t.border}${t.light ? "40" : "70"}`,
        },
        style,
      ]}
    >
      {t.photo && (
        <>
          <Image source={t.photo} style={StyleSheet.absoluteFill} contentFit="cover" />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: t.photoTint }]} />
          <View style={[StyleSheet.absoluteFill, styles.photoLegibility]} />
        </>
      )}
      {t.streak && <View style={[styles.streak, { width: 320 * u, height: 46 * u, top: 30 * u, left: -60 * u }]} />}
      {t.wave && (
        <Svg style={StyleSheet.absoluteFill} viewBox="0 0 300 200" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id={`hill${id}`} x1="1" y1="0.35" x2="0.25" y2="1">
              <Stop offset="0" stopColor={shade(t.wave, t.light ? 0.1 : 0.45)} />
              <Stop offset="0.45" stopColor={t.wave} stopOpacity="0.85" />
              <Stop offset="1" stopColor={shade(t.wave, t.light ? -0.1 : -0.7)} stopOpacity="0.2" />
            </LinearGradient>
            <LinearGradient id={`ripple${id}`} x1="0" y1="0" x2="0.6" y2="1">
              <Stop offset="0" stopColor={t.wave} stopOpacity="0.28" />
              <Stop offset="1" stopColor={t.wave} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Path d="M0 128 C55 145 100 172 150 200 L0 200 Z" fill={`url(#ripple${id})`} />
          <Path d="M140 200 C185 178 202 130 244 110 C266 100 285 97 300 97 L300 200 Z" fill={`url(#hill${id})`} />
        </Svg>
      )}
      <Text style={[styles.clockDate, { fontSize: 8.5 * u, color: subText }]}>{widgetDate(now)}</Text>
      <Text
        style={[
          styles.clockTime,
          { fontSize: 31 * u, lineHeight: 37 * u, marginLeft: 16 * u, color: text },
          t.light && styles.noShadow,
        ]}
      >
        {widgetTime(now)}
      </Text>
      {weather ? (
        <View style={[styles.row, { gap: 6 * u, marginLeft: 18 * u }]}>
          <Text style={{ fontSize: 15 * u }}>{weather.icon}</Text>
          <View>
            <Text style={[styles.weatherTemp, { fontSize: 11 * u, color: text }]}>{weather.temperature}</Text>
            <Text style={[styles.weatherCity, { fontSize: 8.5 * u, color: subText }]}>{weather.place}</Text>
          </View>
        </View>
      ) : (
        // Keeps the card's vertical rhythm without inventing a reading.
        <View style={{ height: 24 * u }} />
      )}
    </View>
  );
}
