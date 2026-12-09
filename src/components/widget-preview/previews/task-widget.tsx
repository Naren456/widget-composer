import { SymbolView } from "expo-symbols";
import { Text, View } from "react-native";

import { colors } from "@/theme/tokens";

import { BASE, type PreviewProps } from "./base";
import { styles } from "./styles";

export type TaskItem = { label: string; done: boolean };

export function TaskWidget({
  width,
  style,
  title = "Today",
  tasks,
}: PreviewProps & { title?: string; tasks: TaskItem[] }) {
  const u = width / BASE;
  return (
    <View
      style={[
        styles.card,
        styles.glass,
        { width, height: 120 * u, borderRadius: 20 * u, padding: 13 * u, gap: 7 * u },
        style,
      ]}
    >
      <View style={styles.taskHeader}>
        <Text style={[styles.taskTitle, { fontSize: 10 * u }]}>{title}</Text>
        <Text style={[styles.taskCount, { fontSize: 7 * u }]}>
          {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
        </Text>
      </View>
      {tasks.slice(0, 3).map((task) => (
        <View key={task.label} style={[styles.row, { gap: 8 * u }]}>
          <View
            style={[
              styles.checkCircle,
              { width: 13 * u, height: 13 * u, borderRadius: 7 * u, borderWidth: 1.5 * u },
              task.done && styles.checkCircleDone,
            ]}
          >
            {task.done && (
              <SymbolView
                name={{ ios: "checkmark", android: "check", web: "check" }}
                tintColor={colors.background}
                size={9 * u}
              />
            )}
          </View>
          <Text style={[styles.taskLabel, { fontSize: 9 * u }]}>{task.label}</Text>
        </View>
      ))}
    </View>
  );
}
