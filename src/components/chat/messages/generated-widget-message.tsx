import { ActivityIndicator, Pressable, Text, View } from "react-native";

import type { DesignReview, WidgetDataMap, WidgetSpec } from "@/client/api";
import { SpecPreview } from "@/components/widget-preview/spec-preview";
import type { PlaceOutcome } from "@/features/home-screen/home-screen-widgets";
import { colors } from "@/theme/tokens";

import { AssistantAvatar } from "./avatar";
import { styles } from "./styles";

function placementText(placement: PlaceOutcome): string {
  switch (placement.kind) {
    case "prompted": return "Confirm the launcher prompt to place it on your home screen.";
    case "manual": return "Saved. Long-press your home screen, open Widgets, then add WidgetComposer.";
    case "updated": return "Updated on your home screen.";
    case "unsupported": return "Saved to your account. Home-screen placement is available in the Android app.";
    case "failed": return `Couldn't save this widget: ${placement.message}`;
  }
}

function DesignReviewCard({ review }: { review: DesignReview }) {
  const lines = review.improvements.length > 0 ? review.improvements : review.strengths.slice(0, 2);
  return (
    <View style={styles.reviewCard}>
      <Text style={styles.reviewScore}>Design review · {review.score}/100</Text>
      <Text style={styles.reviewText}>{review.summary}</Text>
      {lines.map((item, index) => <Text key={index} style={styles.reviewText}>• {item}</Text>)}
    </View>
  );
}

type Props = {
  text: string;
  spec: WidgetSpec;
  data: WidgetDataMap | null;
  dataError?: string;
  sample: boolean;
  placement?: PlaceOutcome;
  adding: boolean;
  designReview?: DesignReview;
  reviewing: boolean;
  designReviewError?: string;
  onAdd: () => void;
  onReview: () => void;
  transparentBackground: boolean;
  onToggleTransparentBackground: (enabled: boolean) => void;
};

export function GeneratedWidgetMessage({
  text,
  spec,
  data,
  dataError,
  sample,
  placement,
  adding,
  designReview,
  reviewing,
  designReviewError,
  onAdd,
  onReview,
  transparentBackground,
  onToggleTransparentBackground,
}: Props) {
  const canRetry = placement?.kind === "failed";
  return (
    <View style={styles.assistantRow}>
      <AssistantAvatar />
      <View style={styles.generatedBody}>
        <Text style={styles.assistantText}>{text}</Text>
        <Pressable
          onPress={() => onToggleTransparentBackground(!transparentBackground)}
          accessibilityRole="switch"
          accessibilityLabel="Transparent widget background"
          accessibilityState={{ checked: transparentBackground }}
          style={styles.transparencyToggle}
        >
          <Text style={styles.transparencyText}>Transparent background</Text>
          <Text style={[styles.transparencyValue, transparentBackground && styles.transparencyEnabled]}>{transparentBackground ? "On" : "Off"}</Text>
        </Pressable>
        <SpecPreview spec={spec} data={data} sample={sample} transparentBackground={transparentBackground} />
        {dataError ? <Text style={styles.dataError}>Live data could not be loaded: {dataError}</Text> : null}
        {designReview ? <DesignReviewCard review={designReview} /> : null}
        {designReviewError ? <Text style={styles.reviewError}>{designReviewError}</Text> : null}
        <Pressable
          onPress={onReview}
          disabled={reviewing}
          accessibilityRole="button"
          accessibilityState={{ disabled: reviewing }}
          style={({ pressed }) => [styles.reviewButton, pressed && !reviewing && styles.addButtonPressed]}
        >
          {reviewing ? <ActivityIndicator size="small" color={colors.brand} /> : null}
          <Text style={styles.reviewButtonText}>{reviewing ? "Reviewing design…" : designReview ? "Review again" : "Validate design"}</Text>
        </Pressable>
        {placement ? (
          <Text style={[styles.placementText, placement.kind === "failed" && styles.placementError]}>
            {placementText(placement)}
          </Text>
        ) : null}
        {!placement || canRetry ? (
          <Pressable
            onPress={onAdd}
            disabled={adding}
            accessibilityRole="button"
            accessibilityState={{ disabled: adding }}
            style={({ pressed }) => [styles.addButton, adding && styles.addButtonDisabled, pressed && !adding && styles.addButtonPressed]}
          >
            <Text style={styles.addButtonText}>{adding ? "Saving…" : canRetry ? "Try again" : "Add to home screen"}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
