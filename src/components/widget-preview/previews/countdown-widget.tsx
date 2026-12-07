import { SymbolView } from "expo-symbols";
import { Text, View } from "react-native";

import { useNow } from "@/hooks/use-now";
import { pad2, timeUntil } from "@/utils/time";

import { BASE, type PreviewProps } from "./base";
import { styles } from "./styles";

export function CountdownWidget({ width, style, title, target }: PreviewProps & { title: string; target: Date }) {
  const u = width / BASE;
  const left = timeUntil(target, useNow());
  const countdown = [
    { value: pad2(left.days), unit: "DAYS" },
    { value: pad2(left.hours), unit: "HOURS" },
    { value: pad2(left.minutes), unit: "MINS" },
  ];
  return (
    <View
      style={[
        styles.card,
        styles.violet,
        { width, height: 120 * u, borderRadius: 20 * u, padding: 13 * u },
        style,
      ]}
    >
      <View style={[styles.row, { gap: 6 * u }]}>
        <SymbolView
          name={{ ios: "calendar", android: "calendar_month", web: "calendar_month" }}
          tintColor="#FFFFFF"
          size={14 * u}
        />
        <Text style={[styles.countdownTitle, { fontSize: 10 * u }]} numberOfLines={1}>
          {title}
        </Text>
        <SymbolView
          name={{ ios: "chevron.right", android: "chevron_right", web: "chevron_right" }}
          tintColor="#FFFFFF"
          size={12 * u}
        />
      </View>
      <View style={styles.countdownRow}>
        {countdown.map((part) => (
          <View key={part.unit} style={styles.countdownPart}>
            <Text style={[styles.countdownValue, { fontSize: 22 * u }]}>{part.value}</Text>
            <Text style={[styles.countdownUnit, { fontSize: 6.5 * u }]}>{part.unit}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
