import * as WebBrowser from "expo-web-browser";
import { memo } from "react";
import { ActivityIndicator, Text, View } from "react-native";

import { colors } from "@/theme/tokens";

import { AssistantAvatar } from "./avatar";
import { styles } from "./styles";

const URL_PATTERN = /(https?:\/\/[^\s)]+)/g;

/** Assistant text with tappable links. */
export function LinkedText({ text }: { text: string }) {
  return (
    <Text style={styles.assistantText}>
      {text.split(URL_PATTERN).map((part, i) =>
        /^https?:\/\//.test(part) ? (
          <Text
            key={i}
            style={styles.link}
            accessibilityRole="link"
            onPress={() => WebBrowser.openBrowserAsync(part)}
          >
            {part}
          </Text>
        ) : (
          part
        ),
      )}
    </Text>
  );
}

/** Shown while the request is genuinely in flight. */
export function PendingMessage() {
  return (
    <View style={styles.assistantRow} accessibilityLiveRegion="polite">
      <AssistantAvatar />
      <View style={[styles.assistantBody, styles.pending]}>
        <ActivityIndicator color={colors.brand} />
        <Text style={styles.pendingText}>Sending…</Text>
      </View>
    </View>
  );
}

export const AssistantMessage = memo(function AssistantMessage({ text }: { text: string }) {
  return (
    <View style={styles.assistantRow}>
      <AssistantAvatar />
      <View style={styles.assistantBody}>
        <LinkedText text={text} />
      </View>
    </View>
  );
});
