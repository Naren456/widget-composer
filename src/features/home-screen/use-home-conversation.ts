import { useRef, useState } from "react";
import { PermissionsAndroid, Platform } from "react-native";

import { messageId, parseRequest, type ChatMessage } from "@/features/chat/compose";
import { addToHomeScreen, setWidgetTransparentBackground, syncPlacedWidget } from "@/features/home-screen/home-screen-widgets";
import {
  generateWidget,
  previewData,
  saveWidget,
  saveWidgetVersion,
  validateWidgetDesign,
  type WidgetSpec,
} from "@/client/api";

const QUERY_LABELS: Record<string, string> = {
  assigned_issues: "issues assigned to you",
  open_pull_requests: "your open pull requests",
  review_requests: "pull requests waiting for your review",
};

/** Turns backend errors into a useful assistant response. */
function generationError(result: Extract<Awaited<ReturnType<typeof generateWidget>>, { ok: false }>): string {
  if (result.code === "LLM_UNAVAILABLE") return "Widget generation isn't set up on the server yet (no AI key).";
  return [result.message, ...result.details].join("\n");
}

function generatedReply(spec: WidgetSpec, updated: boolean): string {
  const sources = spec.dataSources.map(sourceLabel);
  const summary = updated ? "Updated the same widget." : `Here's a preview of "${spec.name}".`;
  return `${summary}${sources.length ? ` It uses ${sources.join(" and ")}.` : ""}`;
}

/** Human label for a data source; tolerates an unparsable URL from the API. */
function sourceLabel(source: WidgetSpec["dataSources"][number]): string {
  if (source.connector === "github") return `${QUERY_LABELS[source.query] ?? source.query} from GitHub`;
  try {
    return new URL(source.url).hostname || source.connector;
  } catch {
    return source.url || source.connector;
  }
}

function hasBluetoothMetric(node: WidgetSpec["root"]): boolean {
  if (node.type === "device_info") return node.metric === "bluetooth_status";
  return (node.type === "column" || node.type === "row") && node.children.some(hasBluetoothMetric);
}

/** Owns the session-only chat thread and its widget actions. */
export function useHomeConversation() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [attachedUrl, setAttachedUrl] = useState<string | null>(null);
  const [attachedImage, setAttachedImage] = useState<{ uri: string; base64: string; mediaType: "image/jpeg" } | null>(null);
  const threadRef = useRef(0);
  const activeWidgetId = useRef<string | null>(null);
  const activeWidgetTransparent = useRef(false);
  const busy = messages.some((message) => message.role === "assistant" && message.pending);

  const send = async () => {
    const { url, description } = parseRequest(text, attachedUrl);
    if (busy || (!url && !description && !attachedImage)) return;

    const thread = threadRef.current;
    const replyId = messageId();
    const prompt = [text.trim(), attachedUrl].filter(Boolean).join(" ") || "Create a widget based on the attached reference image.";
    const transparencyRequest = /\b(?:transparent|see[- ]through|no background|without (?:a )?background)\b/i.test(prompt)
      ? true
      : /\b(?:opaque|solid background|not transparent)\b/i.test(prompt) ? false : null;
    const transparentBackground = transparencyRequest ?? activeWidgetTransparent.current;
    setMessages((current) => [
      ...current,
      { id: messageId(), role: "user", text: text.trim(), url: attachedUrl, imageUri: attachedImage?.uri ?? null },
      { id: replyId, role: "assistant", pending: true },
    ]);
    setText("");
    setAttachedUrl(null);
    setAttachedImage(null);

    try {
      const widgetId = activeWidgetId.current;
      const result = await generateWidget(prompt, widgetId ?? undefined, attachedImage
        ? { mediaType: attachedImage.mediaType, base64: attachedImage.base64 }
        : undefined);
      if (!result.ok) {
        if (threadRef.current !== thread) return;
        setMessages((current) => current.map((message) =>
          message.id === replyId ? { id: replyId, role: "assistant", text: generationError(result) } : message,
        ));
        return;
      }

      const { spec, generationRunId } = result.data;
      if (threadRef.current !== thread) return;
      if (Platform.OS === "android" && Platform.Version >= 31 && hasBluetoothMetric(spec.root)) {
        await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT, {
          title: "Allow Bluetooth status",
          message: "Widget Composer reads whether Bluetooth is on so your home-screen widget can show that status. It does not scan for or list nearby devices.",
          buttonPositive: "Allow",
          buttonNegative: "Not now",
        });
      }

      const saved = widgetId
        ? await saveWidgetVersion(widgetId, spec, generationRunId)
        : await saveWidget(spec, generationRunId);
      if (threadRef.current !== thread) return;
      if (!saved.ok) {
        setMessages((current) => current.map((message) =>
          message.id === replyId ? { id: replyId, role: "assistant", text: `I couldn't save this widget update: ${saved.message}` } : message,
        ));
        return;
      }

      const savedWidgetId = widgetId ?? saved.data.id;
      activeWidgetId.current = savedWidgetId;
      activeWidgetTransparent.current = transparentBackground;
      const preview = await previewData(spec);
      if (threadRef.current !== thread) return;
      const placed = preview.ok && syncPlacedWidget(savedWidgetId, spec, preview.data.data, preview.data.sample, transparentBackground);
      setMessages((current) => current.map((message) =>
        message.id === replyId
          ? {
              id: replyId,
              role: "assistant",
              text: generatedReply(spec, widgetId !== null),
              spec,
              widgetId: savedWidgetId,
              transparentBackground,
              data: preview.ok ? preview.data.data : null,
              ...(!preview.ok ? { dataError: preview.message } : {}),
              sample: preview.ok && preview.data.sample,
              generationRunId,
              ...(placed ? { placement: { kind: "updated" as const } } : {}),
            }
          : placed && message.role === "assistant" && "spec" in message && message.widgetId === savedWidgetId
            ? { ...message, placement: { kind: "updated" as const } }
            : message,
      ));
    } catch {
      // Never leave the optimistic reply pending if something unexpected throws.
      if (threadRef.current !== thread) return;
      setMessages((current) => current.map((message) =>
        message.id === replyId
          ? { id: replyId, role: "assistant", text: "Something went wrong while building this widget. Please try again." }
          : message,
      ));
    }
  };

  const addWidget = async (id: string) => {
    const message = messages.find((item) => item.id === id);
    if (!message || message.role !== "assistant" || !("spec" in message) || !message.spec || message.adding) return;
    if (message.placement && message.placement.kind !== "failed") return;

    setMessages((current) => current.map((item) =>
      item.id === id && item.role === "assistant" && "spec" in item ? { ...item, adding: true } : item,
    ));
    const placement = await addToHomeScreen(message.spec, message.generationRunId, {
      data: message.data ?? null,
      sample: message.sample ?? false,
    }, message.widgetId, message.transparentBackground ?? false);
    setMessages((current) => current.map((item) =>
      item.id === id && item.role === "assistant" && "spec" in item ? { ...item, adding: false, placement } : item,
    ));
  };

  const toggleTransparentBackground = (id: string, enabled: boolean) => {
    const message = messages.find((item) => item.id === id);
    if (!message || message.role !== "assistant" || !("spec" in message) || !message.spec) return;
    if (message.widgetId === activeWidgetId.current) activeWidgetTransparent.current = enabled;
    if (message.widgetId) setWidgetTransparentBackground(message.widgetId, enabled);
    setMessages((current) => current.map((item) => item.id === id && item.role === "assistant" && "spec" in item
      ? { ...item, transparentBackground: enabled }
      : item));
  };

  const reviewDesign = async (id: string) => {
    const message = messages.find((item) => item.id === id);
    if (!message || message.role !== "assistant" || !("spec" in message) || !message.spec || message.reviewing) return;
    setMessages((current) => current.map((item) => item.id === id && item.role === "assistant" && "spec" in item
      ? { ...item, reviewing: true, designReviewError: undefined }
      : item));
    const result = await validateWidgetDesign(message.spec);
    setMessages((current) => current.map((item) => item.id === id && item.role === "assistant" && "spec" in item
      ? result.ok
        ? { ...item, reviewing: false, designReview: result.data.review, designReviewError: undefined }
        : { ...item, reviewing: false, designReviewError: result.message }
      : item));
  };

  const startNewChat = () => {
    threadRef.current += 1;
    activeWidgetId.current = null;
    activeWidgetTransparent.current = false;
    setMessages([]);
    setText("");
    setAttachedUrl(null);
    setAttachedImage(null);
  };

  return {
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
  };
}
