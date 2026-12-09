import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { spacing } from "@/theme/tokens";

import { AccountRow } from "./account-row";
import { MenuRow } from "./menu-row";
import { styles } from "./styles";

type Props = {
  open: boolean;
  onClose: () => void;
  onNewChat: () => void;
  onOpenTemplates: () => void;
  onOpenProfile: () => void;
};

/** Slide-in drawer in the ChatGPT pattern: primary actions at the top, account at the bottom. */
export function Sidebar({ open, onClose, onNewChat, onOpenTemplates, onOpenProfile }: Props) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const drawerWidth = Math.min(width * 0.82, 320);

  return (
    <View
      style={[StyleSheet.absoluteFill, { pointerEvents: open ? "auto" : "none" }]}
      aria-hidden={!open}
      importantForAccessibility={open ? "auto" : "no-hide-descendants"}
    >
      <Animated.View
        style={[
          styles.backdrop,
          { opacity: open ? 1 : 0, transitionProperty: "opacity", transitionDuration: 220 },
        ]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close menu" />
      </Animated.View>

      <Animated.View
        accessibilityViewIsModal={open}
        style={[
          styles.drawer,
          {
            width: drawerWidth,
            paddingTop: insets.top + spacing.md,
            paddingBottom: insets.bottom + spacing.md,
            transform: [{ translateX: open ? 0 : -drawerWidth }],
            transitionProperty: "transform",
            transitionDuration: 240,
            transitionTimingFunction: "ease-out",
          },
        ]}
      >
        <MenuRow
          icon={{ ios: "square.and.pencil", android: "edit_square", web: "edit_square" }}
          label="New chat"
          onPress={onNewChat}
        />
        <MenuRow
          icon={{ ios: "square.grid.2x2", android: "widgets", web: "widgets" }}
          label="Prebuilt widgets"
          meta="Ready-made widget specs"
          onPress={onOpenTemplates}
        />
        <View style={styles.spacer} />
        <AccountRow onPress={onOpenProfile} />
      </Animated.View>
    </View>
  );
}
