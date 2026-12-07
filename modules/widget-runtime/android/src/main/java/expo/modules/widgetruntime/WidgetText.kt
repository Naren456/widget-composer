package expo.modules.widgetruntime

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.sp
import androidx.glance.text.FontFamily
import androidx.glance.text.FontWeight
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import kotlin.math.pow

/** Builds a Glance text style from the palette helpers. */
internal fun textStyle(color: Color, size: Int, weight: FontWeight, fontFamily: FontFamily = FontFamily.SansSerif) =
  TextStyle(color = ColorProvider(color), fontSize = size.sp, fontWeight = weight, fontFamily = fontFamily)

/** Black or white text for an accent fill, using WCAG relative luminance. */
internal fun materialOnColor(color: Int): Int {
  fun linear(channel: Int): Double {
    val normalized = channel / 255.0
    return if (normalized <= 0.04045) normalized / 12.92 else ((normalized + 0.055) / 1.055).pow(2.4)
  }
  val luminance = 0.2126 * linear(android.graphics.Color.red(color)) +
    0.7152 * linear(android.graphics.Color.green(color)) +
    0.0722 * linear(android.graphics.Color.blue(color))
  return if (luminance > 0.179) android.graphics.Color.rgb(29, 27, 32) else android.graphics.Color.WHITE
}
