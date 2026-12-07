package expo.modules.widgetruntime

import android.content.Context
import android.content.res.Configuration
import androidx.compose.ui.graphics.Color
import androidx.glance.text.FontFamily
import org.json.JSONObject

/** Resolved Material palette plus the font family for one widget render pass. */
internal data class WidgetPalette(
  val background: Color,
  val surface: Color,
  val text: Color,
  val muted: Color,
  val accent: Color,
  val divider: Color,
  val fontFamily: FontFamily,
  val fontKey: String,
) {
  companion object {
    fun from(context: Context, theme: String, fontKey: String, custom: JSONObject?): WidgetPalette {
      val isNight = (context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES
      val dark = theme == "dark" || (theme == "system" && isNight)
      val font = when (fontKey) {
        "serif" -> FontFamily.Serif
        "monospace" -> FontFamily.Monospace
        else -> FontFamily.SansSerif
      }
      fun parse(value: String) = Color(android.graphics.Color.parseColor(value))
      val fallback = if (dark) {
        listOf("#141218", "#211F26", "#E6E1E5", "#CAC4D0", "#D0BCFF", "#938F99")
      } else {
        listOf("#FEF7FF", "#F7F2FA", "#1D1B20", "#49454F", "#6750A4", "#79747E")
      }
      val values = listOf("background", "surface", "text", "muted", "accent", "border").mapIndexed { index, key ->
        custom?.optString(key)?.takeIf { it.matches(Regex("^#[0-9a-fA-F]{6}$")) } ?: fallback[index]
      }.map(::parse)
      return WidgetPalette(values[0], values[1], values[2], values[3], values[4], values[5], font, fontKey)
    }
  }
}
