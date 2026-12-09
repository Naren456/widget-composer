import { SymbolView } from "expo-symbols";
import { Pressable, Text, View } from "react-native";

import { colors } from "@/theme/tokens";

import { styles } from "./styles";

/** Guest account entry pinned to the bottom of the drawer. */
export function AccountRow({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Profile"
      style={({ pressed }) => [styles.account, pressed && styles.rowPressed]}
    >
      <View style={styles.accountAvatar}>
        <Text style={styles.accountInitial}>G</Text>
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>Guest</Text>
        <Text style={styles.rowMeta}>Not signed in</Text>
      </View>
      <SymbolView
        name={{ ios: "chevron.right", android: "chevron_right", web: "chevron_right" }}
        tintColor={colors.textMuted}
        size={16}
      />
    </Pressable>
  );
}
