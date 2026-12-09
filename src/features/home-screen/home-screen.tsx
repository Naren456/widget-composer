import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import {
  Alert,
  AppState,
  BackHandler,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import { Composer } from "@/components/chat/composer";
import { MessageList } from "@/components/chat/message-list";
import { Sidebar } from "@/components/chat/sidebar";
import { Screen } from "@/components/ui/screen";
import { refreshPlacedWidgets } from "@/features/home-screen/home-screen-widgets";
import { styles } from "@/features/home-screen/home-screen-styles";
import { useHomeConversation } from "@/features/home-screen/use-home-conversation";
import { colors, spacing } from "@/theme/tokens";
import { suggestions } from "@/features/chat/presets";
import { homeScreenWidgets } from "../../../modules/widget-runtime";

/** Chat-style home: sends prompts to the WidgetComposer API. The thread is session-only state. */
export default function Home() {
  const {
    messages,
    text,
    setText,
    attachedUrl,
    setAttachedUrl,
    attachedImage,
    setAttachedImage,
    busy,
    send,
    addWidget,
    reviewDesign,
    toggleTransparentBackground,
    startNewChat,
  } = useHomeConversation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [refreshNotice, setRefreshNotice] = useState<string | null>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const params = useLocalSearchParams<{ widget?: string; refresh?: string; lockSetup?: string; ts?: string }>();
  const paramsRef = useRef(params);
  const handledRefreshRef = useRef<string | null>(null);
  const handledLockScreenRef = useRef<string | null>(null);

  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  // Refresh notices are transient status, not a permanent banner.
  useEffect(() => {
    if (!refreshNotice) return;
    const timer = setTimeout(() => setRefreshNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [refreshNotice]);

  // Android back closes the drawer before leaving the screen.
  useEffect(() => {
    if (!drawerOpen) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      setDrawerOpen(false);
      return true;
    });
    return () => sub.remove();
  }, [drawerOpen]);

  // Placed widgets get fresh data whenever the app is opened or comes back to the foreground.
  useEffect(() => {
    const hasPendingWidgetRefresh = paramsRef.current.refresh === "true" && Boolean(paramsRef.current.widget);
    if (!hasPendingWidgetRefresh) void refreshPlacedWidgets();
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      const current = paramsRef.current;
      const key = `${current.widget}:${current.ts}`;
      const hasPendingRefresh = current.refresh === "true" && Boolean(current.widget) && handledRefreshRef.current !== key;
      if (!hasPendingRefresh) void refreshPlacedWidgets();
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (params.refresh !== "true" || !params.widget || !params.ts) return;
    const key = `${params.widget}:${params.ts}`;
    if (handledRefreshRef.current === key) return;
    handledRefreshRef.current = key;
    setRefreshNotice("Refreshing widget…");
    void refreshPlacedWidgets({ widgetId: params.widget, force: true }).then(({ updated, failures }) => {
      setRefreshNotice(failures.length
        ? `${updated ? `Updated ${updated} widget${updated === 1 ? "" : "s"}. ` : ""}${failures[0]}`
        : updated
          ? `Widget refreshed${updated > 1 ? ` (${updated} widgets)` : ""}.`
          : "No placed widget was refreshed.");
    });
  }, [params.refresh, params.ts, params.widget]);

  useEffect(() => {
    if (params.lockSetup !== "true" || !params.ts || handledLockScreenRef.current === params.ts) return;
    handledLockScreenRef.current = params.ts;
    const widgetRuntime = homeScreenWidgets;
    if (!widgetRuntime) {
      Alert.alert("Lock screen unavailable", "The Android widget runtime is not available in this app build.");
      return;
    }

    Alert.alert(
      "Enable the lock-screen shortcut?",
      "Android requires you to approve WidgetComposer as a device administrator. This permission is used only to lock the screen when you tap the widget action; it cannot erase your data.",
      [
        { text: "Not now", style: "cancel" },
        {
          text: "Continue",
          onPress: () => {
            try {
              if (!widgetRuntime.requestLockScreenAdmin()) {
                Alert.alert("Setup unavailable", "Android could not open the device-admin approval screen.");
              }
            } catch (error) {
              Alert.alert("Setup unavailable", error instanceof Error ? error.message : "Android could not open device-admin settings.");
            }
          },
        },
      ],
    );
  }, [params.lockSetup, params.ts]);

  const newChat = () => {
    startNewChat();
    setDrawerOpen(false);
  };

  const fromDrawer = (go: () => void) => {
    setDrawerOpen(false);
    go();
  };

  const empty = messages.length === 0;

  return (
    <Screen insetTop={spacing.xs} insetBottom={spacing.sm}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <View style={styles.header}>
          <Pressable
            onPress={() => setDrawerOpen(true)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Open menu"
            style={styles.headerButton}
          >
            <SymbolView
              name={{ ios: "line.3.horizontal", android: "menu", web: "menu" }}
              tintColor={colors.text}
              size={22}
            />
          </Pressable>
          <Text style={styles.title} accessibilityRole="header">
            Widget<Text style={styles.accent}>Composer</Text>
          </Text>
          <Pressable
            onPress={newChat}
            disabled={empty}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="New chat"
            accessibilityState={{ disabled: empty }}
            style={styles.headerButton}
          >
            <SymbolView
              name={{ ios: "square.and.pencil", android: "edit_square", web: "edit_square" }}
              tintColor={empty ? colors.textSubtle : colors.text}
              size={21}
            />
          </Pressable>
        </View>
        {refreshNotice && (
          <Text style={styles.refreshNotice}>
            {refreshNotice}
          </Text>
        )}

        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={[styles.thread, empty && styles.threadEmpty]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          <MessageList messages={messages} onAddWidget={addWidget} onReviewDesign={reviewDesign} onToggleTransparentBackground={toggleTransparentBackground} />
        </ScrollView>

        {empty && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.suggestions}
            style={styles.suggestionsBar}
          >
            {suggestions.map((s) => (
              <Pressable
                key={s.title}
                onPress={() => setText(s.prompt)}
                accessibilityRole="button"
                accessibilityHint="Fills in the message"
                style={({ pressed }) => [styles.suggestion, pressed && styles.pressed]}
              >
                <Text style={styles.suggestionTitle}>{s.title}</Text>
                <Text style={styles.suggestionBody}>{s.body}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        <View style={styles.composer}>
          <Composer
            value={text}
            onChangeText={setText}
            attachedUrl={attachedUrl}
            onAttachUrl={setAttachedUrl}
            attachedImage={attachedImage}
            onAttachImage={setAttachedImage}
            onSend={send}
            busy={busy}
          />
        </View>
      </KeyboardAvoidingView>

      <Sidebar
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onNewChat={newChat}
        onOpenTemplates={() => fromDrawer(() => router.push("/templates"))}
        onOpenProfile={() => fromDrawer(() => router.push("/profile"))}
      />
    </Screen>
  );
}
