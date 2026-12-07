import type { WidgetDataMap } from "@/client/api";

const BINDING = /^([a-z][a-z0-9_]{0,23})\.(?:count|items\[(\d{1,2})\]\.(title|url|repo|number|author|updatedAt|imageUrl|summary|publishedAt|sourceName))$/;

/** Resolves `<source>.count` or `<source>.items[i].<field>` against preview data. */
export function resolve(binding: string, data: WidgetDataMap | null): string | null {
  const match = BINDING.exec(binding);
  if (!match) return null;
  const source = data?.[match[1]];
  if (!source) return null;
  if (match[2] === undefined) return String(source.count);
  const item = source.items[Number(match[2])];
  const value = item?.[match[3] as keyof typeof item];
  return value === undefined ? null : String(value);
}

/** Fills `{{binding}}` placeholders; anything unresolved shows as a dash. */
export function template(value: string, data: WidgetDataMap | null): string {
  return value.replace(/\{\{\s*([^{}]*?)\s*\}\}/g, (_placeholder, binding: string) => resolve(binding.trim(), data) ?? "–");
}
