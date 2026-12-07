import { View } from "react-native";

import {
  ClockWidget,
  CountdownWidget,
  MorningWidget,
  MountainWidget,
  QuoteWidget,
  TaskWidget,
} from "@/features/widgets/components/preview/previews";

import type { PageProps } from "./page-types";
import { Heading } from "./shared";
import { styles } from "./styles";

const examples = {
  quote: "A better\nversion of you\nevery day.",
  mountain: "Discipline today,\nbrighter tomorrow.",
  tasks: [
    { label: "Plan the week", done: true },
    { label: "Read 10 pages", done: false },
    { label: "Exercise", done: false },
  ],
};

function nextNewYear(now = new Date()): Date {
  return new Date(now.getFullYear() + 1, 0, 1);
}

export function CreatePage({ width }: PageProps) {
  const gap = 12;
  const cardWidth = Math.min((width - gap) / 2, 180);

  return (
    <View style={styles.page}>
      <Heading
        parts={[{ text: "Create beautiful\nwidgets " }, { text: "with AI", accent: true }]}
        subtitle="Turn simple ideas into stunning home screen widgets in seconds."
      />
      <View style={[styles.grid, { width: cardWidth * 2 + gap, gap }]}>
        <ClockWidget width={cardWidth} style={{ height: cardWidth * 0.8 }} />
        <QuoteWidget width={cardWidth} style={{ height: cardWidth * 0.8 }} text={examples.quote} />
        <MountainWidget width={cardWidth} style={{ height: cardWidth * 0.8 }} text={examples.mountain} />
        <CountdownWidget width={cardWidth} style={{ height: cardWidth * 0.8 }} title="New Year" target={nextNewYear()} />
        <TaskWidget width={cardWidth} style={{ height: cardWidth * 0.8 }} tasks={examples.tasks} />
        <MorningWidget width={cardWidth} style={{ height: cardWidth * 0.8 }} />
      </View>
    </View>
  );
}
