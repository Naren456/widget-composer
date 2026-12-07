import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";

import { colors } from "@/theme/tokens";
import { normalizeUrl } from "@/utils/url";

import { ImageChip, LinkInputRow, UrlChip } from "./attachments";
import { styles } from "./styles";
import type { ComposerProps } from "./types";
import { useReferenceImage } from "./use-reference-image";

const MAX_LENGTH = 4_000;

/** ChatGPT-style prompt pill: attach a site, type the request, send. */
export function Composer({ value, onChangeText, attachedUrl, onAttachUrl, attachedImage, onAttachImage, onSend, busy = false }: ComposerProps) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkDraft, setLinkDraft] = useState("");
  const [focused, setFocused] = useState(false);
  const { imagePicking, pickImage } = useReferenceImage(onAttachImage, busy);

  const linkUrl = normalizeUrl(linkDraft);
  const canSend = !busy && (value.trim().length > 0 || attachedUrl !== null || attachedImage !== null);

  const attach = () => {
    if (!linkUrl) return;
    onAttachUrl(linkUrl);
    setLinkDraft("");
    setLinkOpen(false);
  };

  return (
    <View style={[styles.container, focused && styles.containerFocused]}>
      {attachedUrl && <UrlChip url={attachedUrl} onRemove={() => onAttachUrl(null)} />}
      {attachedImage && <ImageChip image={attachedImage} onRemove={() => onAttachImage(null)} />}
      {linkOpen && <LinkInputRow value={linkDraft} onChangeText={setLinkDraft} onSubmit={attach} valid={Boolean(linkUrl)} />}

      <View style={styles.row}>
        <Pressable
          onPress={() => setLinkOpen((v) => !v)}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={linkOpen ? "Close link field" : "Add a website or GitHub link"}
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
        >
          <SymbolView
            name={
              linkOpen
                ? { ios: "xmark", android: "close", web: "close" }
                : { ios: "plus", android: "add", web: "add" }
            }
            tintColor={colors.text}
            size={20}
          />
        </Pressable>

        <Pressable
          onPress={() => void pickImage()}
          disabled={busy || imagePicking}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel="Attach a widget design reference image"
          accessibilityState={{ disabled: busy || imagePicking }}
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed, (busy || imagePicking) && styles.disabled]}
        >
          <SymbolView name={{ ios: "photo", android: "image", web: "image" }} tintColor={colors.text} size={19} />
        </Pressable>

        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          multiline
          maxLength={MAX_LENGTH}
          placeholder="Describe a widget from a website, GitHub, or your local clock…"
          placeholderTextColor={colors.textSubtle}
          style={styles.input}
          accessibilityLabel="Describe your widget"
        />

        <Pressable
          onPress={onSend}
          disabled={!canSend}
          accessibilityRole="button"
          accessibilityLabel="Send"
          accessibilityState={{ disabled: !canSend }}
          style={({ pressed }) => [styles.send, !canSend && styles.sendDisabled, pressed && styles.pressed]}
        >
          <SymbolView
            name={{ ios: "arrow.up", android: "arrow_upward", web: "arrow_upward" }}
            tintColor={canSend ? colors.background : colors.textSubtle}
            size={18}
          />
        </Pressable>
      </View>
    </View>
  );
}
