import { Image } from "expo-image";
import { View } from "react-native";

import { styles } from "./styles";

/** Small round brand mark shown beside every assistant message. */
export function AssistantAvatar() {
  return (
    <View style={styles.avatar}>
      <Image
        source={require("@/assets/images/brand/logo-symbol.png")}
        style={styles.avatarLogo}
        contentFit="contain"
      />
    </View>
  );
}
