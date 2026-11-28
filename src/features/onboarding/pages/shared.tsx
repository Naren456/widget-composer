import { SymbolView } from "expo-symbols";
import { Text, View } from "react-native";

import { colors } from "@/theme/tokens";

import { styles } from "./styles";

type HeadingPart = { text: string; accent?: boolean };

export function Heading({ parts, subtitle }: { parts: HeadingPart[]; subtitle: string }) {
  return (
    <View style={styles.heading}>
      <Text style={styles.title} accessibilityRole="header">
        {parts.map((part) => (
          <Text key={part.text} style={part.accent && styles.accent}>
            {part.text}
          </Text>
        ))}
      </Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

export function Sparkle({ size, style }: { size: number; style?: object }) {
  return (
    <SymbolView
      name={{ ios: "sparkle", android: "auto_awesome", web: "auto_awesome" }}
      tintColor={colors.brand}
      size={size}
      style={[{ position: "absolute" }, style]}
    />
  );
}
