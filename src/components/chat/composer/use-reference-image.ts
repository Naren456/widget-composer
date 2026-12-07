import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Alert } from "react-native";

import type { ReferenceImage } from "./types";

/** Keep the base64 payload small enough for one JSON request. */
const MAX_IMAGE_BASE64_CHARS = 4_500_000;
const MAX_IMAGE_SIDE = 1280;

/** Picks, downscales and compresses a photo to use as a widget design reference. */
export function useReferenceImage(onAttach: (image: ReferenceImage | null) => void, busy: boolean) {
  const [imagePicking, setImagePicking] = useState(false);

  const pickImage = async () => {
    if (imagePicking || busy) return;
    setImagePicking(true);
    try {
      const picked = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: false,
      });
      if (picked.canceled || !picked.assets[0]) return;
      const asset = picked.assets[0];
      const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(asset.width, asset.height));
      const editor = ImageManipulator.manipulate(asset.uri);
      if (scale < 1) editor.resize({ width: Math.round(asset.width * scale), height: Math.round(asset.height * scale) });
      const rendered = await editor.renderAsync();
      const processed = await rendered.saveAsync({
        format: SaveFormat.JPEG,
        compress: 0.78,
        base64: true,
      });
      if (!processed.base64 || processed.base64.length > MAX_IMAGE_BASE64_CHARS) {
        Alert.alert("Image too large", "Choose a smaller image for your widget reference.");
        return;
      }
      onAttach({ uri: processed.uri, base64: processed.base64, mediaType: "image/jpeg" });
    } catch {
      Alert.alert("Couldn’t attach image", "Try selecting a different image.");
    } finally {
      setImagePicking(false);
    }
  };

  return { imagePicking, pickImage };
}
