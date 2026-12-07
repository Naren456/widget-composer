package expo.modules.widgetruntime

import android.content.Intent
import android.net.Uri
import org.json.JSONObject

private val PLACEHOLDER = Regex("""\{\{\s*([^{}]*?)\s*\}\}""")
private val BINDING = Regex("""^([a-z][a-z0-9_]{0,23})\.(?:count|items\[(\d{1,2})\]\.(title|url|repo|number|author|updatedAt|imageUrl|summary|publishedAt|sourceName))$""")

/** Fills `{{binding}}` placeholders; anything unresolved shows as a dash. */
internal fun template(value: String, data: JSONObject?): String = PLACEHOLDER.replace(value) { match ->
  resolve(data, match.groupValues[1].trim()) ?: "–"
}

/** `<source>.count` or `<source>.items[i].<field>` against the stored data. */
internal fun resolve(data: JSONObject?, binding: String): String? {
  val match = BINDING.matchEntire(binding) ?: return null
  val source = data?.optJSONObject(match.groupValues[1]) ?: return null
  if (match.groupValues[2].isEmpty()) return if (source.has("count")) source.optInt("count").toString() else null
  val item = source.optJSONArray("items")?.optJSONObject(match.groupValues[2].toInt()) ?: return null
  return item.opt(match.groupValues[3])?.toString()
}

/** Only HTTPS URLs with a host may open; matches the server's `open_url` rule. */
internal fun safeUrl(url: String?): String? = url?.takeIf {
  it.startsWith("https://") && Uri.parse(it).host?.isNotBlank() == true
}

internal fun openUrlIntent(url: String) = Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
