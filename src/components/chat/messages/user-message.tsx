import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { memo } from "react";
import { Text, View } from "react-native";

import { colors } from "@/theme/tokens";
import { hostFromUrl } from "@/utils/url";

import { styles } from "./styles";

export const UserMessage = memo(function UserMessage({ text, url, imageUri }: { text: string; url: string | null; imageUri?: string | null }) {
  return (
    <View style={styles.userRow}>
      <View style={styles.userBubble}>
        {url && (
          <View style={styles.userLink}>
            <SymbolView name={{ ios: "link", android: "link", web: "link" }} tintColor={colors.brand} size={12} />
            <Text style={styles.userLinkText} numberOfLines={1}>
              {hostFromUrl(url)}
            </Text>
          </View>
        )}
        {text.length > 0 && <Text style={styles.userText}>{text}</Text>}
        {imageUri ? <Image source={{ uri: imageUri }} style={styles.userReferenceImage} contentFit="cover" accessibilityLabel="Widget design reference" /> : null}
      </View>
    </View>
  );
});
