import { SymbolView } from "expo-symbols";
import { Text, View } from "react-native";

import { ClockWidget } from "@/features/widgets/components/preview/previews";
import { colors } from "@/theme/tokens";

import type { PageProps } from "./page-types";
import { Heading, Sparkle } from "./shared";
import { styles } from "./styles";

export function DescribePage({ width }: PageProps) {
  const previewWidth = Math.min(width * 0.62, 230);

  return (
    <View style={styles.page}>
      <Heading
        parts={[{ text: "Just " }, { text: "describe", accent: true }, { text: "\nyour idea" }]}
        subtitle={"Tell the AI what you want —\na clock, quote, todo list, countdown\nor anything you imagine."}
      />
      <View style={styles.describeBody}>
        <View style={styles.prompt}>
          <SymbolView
            name={{ ios: "sparkles", android: "auto_awesome", web: "auto_awesome" }}
            tintColor={colors.text}
            size={18}
          />
          <Text style={styles.promptText}>A minimal dark clock widget{"\n"}with date and weather</Text>
          <View style={styles.promptSend}>
            <SymbolView
              name={{ ios: "arrow.right", android: "arrow_forward", web: "arrow_forward" }}
              tintColor={colors.background}
              size={18}
            />
          </View>
        </View>
        <SymbolView
          name={{ ios: "arrow.down", android: "arrow_downward", web: "arrow_downward" }}
          tintColor={colors.brand}
          size={36}
          style={styles.downArrow}
        />
        <View>
          <ClockWidget width={previewWidth} />
          <Sparkle size={18} style={{ left: -34, top: previewWidth * 0.2 }} />
          <Sparkle size={14} style={{ right: -30, top: previewWidth * 0.36 }} />
        </View>
      </View>
    </View>
  );
}
