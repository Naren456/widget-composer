import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

import { AssistantMessage, GeneratedWidgetMessage, PendingMessage, UserMessage } from "@/features/chat/components/messages";
import type { ChatMessage } from "@/features/chat/compose";
import { colors, spacing, typography } from "@/theme/tokens";

type Props = {
  messages: ChatMessage[];
  onAddWidget: (id: string) => void;
  onReviewDesign: (id: string) => void;
  onToggleTransparentBackground: (id: string, enabled: boolean) => void;
};

/** Renders the welcome state or the messages in the current chat. */
export function MessageList({ messages, onAddWidget, onReviewDesign, onToggleTransparentBackground }: Props) {
  if (messages.length === 0) {
    return (
      <View style={styles.welcome}>
        <Image
          source={require("@/assets/images/brand/logo-symbol.png")}
          style={styles.welcomeLogo}
          contentFit="contain"
        />
        <Text style={styles.welcomeTitle}>What should your widget show?</Text>
        <Text style={styles.welcomeBody}>Describe a widget, share a website, or ask for GitHub activity or a local clock.</Text>
      </View>
    );
  }

  return messages.map((message) => {
    if (message.role === "user") {
      return <UserMessage key={message.id} text={message.text} url={message.url} imageUri={message.imageUri} />;
    }
    if (message.pending) return <PendingMessage key={message.id} />;
    if (!message.spec) return <AssistantMessage key={message.id} text={message.text} />;

    return (
      <GeneratedWidgetMessage
        key={message.id}
        text={message.text}
        spec={message.spec}
        data={message.data ?? null}
        dataError={message.dataError}
        sample={message.sample ?? false}
        designReview={message.designReview}
        reviewing={message.reviewing ?? false}
        designReviewError={message.designReviewError}
        placement={message.placement}
        adding={message.adding ?? false}
        onAdd={() => void onAddWidget(message.id)}
        onReview={() => void onReviewDesign(message.id)}
        transparentBackground={message.transparentBackground ?? false}
        onToggleTransparentBackground={(enabled) => onToggleTransparentBackground(message.id, enabled)}
      />
    );
  });
}

const styles = StyleSheet.create({
  welcome: {
    alignItems: "center",
    paddingHorizontal: spacing.xl,
  },
  welcomeLogo: {
    width: 44,
    height: 41,
    marginBottom: spacing.lg,
  },
  welcomeTitle: {
    ...typography.heading,
    fontSize: 22,
    lineHeight: 28,
    color: colors.text,
    textAlign: "center",
  },
  welcomeBody: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: spacing.sm,
  },
});
