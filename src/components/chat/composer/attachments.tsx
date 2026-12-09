import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { Pressable, Text, TextInput, View } from "react-native";

import { colors } from "@/theme/tokens";
import { hostFromUrl } from "@/utils/url";

import { styles } from "./styles";
import type { ReferenceImage } from "./types";

const CLOSE_ICON = { ios: "xmark", android: "close", web: "close" } as const;

function RemoveButton({ onPress, label }: { onPress: () => void; label: string }) {
  return (
    <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel={label}>
      <SymbolView name={CLOSE_ICON} tintColor={colors.textMuted} size={14} />
    </Pressable>
  );
}

/** Chip for a website attached with the + button. */
export function UrlChip({ url, onRemove }: { url: string; onRemove: () => void }) {
  return (
    <View style={styles.chip}>
      <SymbolView name={{ ios: "link", android: "link", web: "link" }} tintColor={colors.brand} size={14} />
      <Text style={styles.chipText} numberOfLines={1}>
        {hostFromUrl(url)}
      </Text>
      <RemoveButton onPress={onRemove} label="Remove website" />
    </View>
  );
}

/** Chip for an attached design reference image. */
export function ImageChip({ image, onRemove }: { image: ReferenceImage; onRemove: () => void }) {
  return (
    <View style={styles.imageChip}>
      <Image source={{ uri: image.uri }} style={styles.imageThumb} contentFit="cover" />
      <Text style={styles.chipText}>Visual reference</Text>
      <RemoveButton onPress={onRemove} label="Remove image" />
    </View>
  );
}

/** Inline field for entering the website or GitHub URL to attach. */
export function LinkInputRow({
  value,
  onChangeText,
  onSubmit,
  valid,
}: {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  valid: boolean;
}) {
  return (
    <View style={styles.linkRow}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        autoFocus
        placeholder="Paste a website or GitHub URL"
        placeholderTextColor={colors.textSubtle}
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="done"
        style={styles.linkInput}
        accessibilityLabel="Website or GitHub URL"
      />
      <Pressable
        onPress={onSubmit}
        disabled={!valid}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Attach website"
        accessibilityState={{ disabled: !valid }}
      >
        <Text style={[styles.linkAction, !valid && styles.linkActionDisabled]}>Add</Text>
      </Pressable>
    </View>
  );
}
