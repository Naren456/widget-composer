package expo.modules.widgetruntime

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.util.Base64
import org.json.JSONObject

private const val MAX_WIDGET_IMAGE_SIDE_PX = 512
private val IMAGE_BINDING = Regex("""^([a-z][a-z0-9_]{0,23})\.items\[(\d{1,2})\]\.imageUrl$""")
private val ASSET_BINDING = Regex("""^asset_[0-9a-f-]{36}$""", RegexOption.IGNORE_CASE)

/** Decodes every image binding referenced by the spec (plus its background) once. */
internal fun decodeImages(root: JSONObject?, data: JSONObject?, backgroundAssetId: String? = null): Map<String, Bitmap> {
  val bindings = linkedSetOf<String>()
  collectImageBindings(root, bindings)
  backgroundAssetId?.let { bindings.add("asset_$it") }
  return bindings.mapNotNull { binding ->
    val asset = ASSET_BINDING.matches(binding)
    val encoded = if (asset) {
      data?.optJSONObject(binding)?.optJSONArray("items")?.optJSONObject(0)?.optString("imageData")
    } else {
      val match = IMAGE_BINDING.matchEntire(binding) ?: return@mapNotNull null
      val index = match.groupValues[2].toIntOrNull() ?: return@mapNotNull null
      data?.optJSONObject(match.groupValues[1])?.optJSONArray("items")?.optJSONObject(index)?.optString("imageData")
    }?.takeIf(String::isNotBlank) ?: return@mapNotNull null
    decodeWidgetImage(encoded)?.let { bitmap -> binding to bitmap }
  }.toMap()
}

private fun collectImageBindings(node: JSONObject?, found: MutableSet<String>) {
  if (node == null) return
  when (node.optString("type")) {
    "image" -> node.optString("source").takeIf { IMAGE_BINDING.matches(it) || ASSET_BINDING.matches(it) }?.let(found::add)
    "column", "row" -> node.optJSONArray("children")?.let { children ->
      for (index in 0 until children.length()) collectImageBindings(children.optJSONObject(index), found)
    }
  }
}

internal fun decodeWidgetImage(encoded: String): Bitmap? {
  if (encoded.length > 700_000) return null
  return runCatching {
    val bytes = Base64.decode(encoded, Base64.DEFAULT)
    val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    BitmapFactory.decodeByteArray(bytes, 0, bytes.size, bounds)
    if (bounds.outWidth <= 0 || bounds.outHeight <= 0 || bounds.outWidth > 10_000 || bounds.outHeight > 10_000) {
      null
    } else {
      var sample = 1
      while (maxOf(bounds.outWidth, bounds.outHeight) / sample > 1024) sample *= 2
      val decoded = BitmapFactory.decodeByteArray(bytes, 0, bytes.size, BitmapFactory.Options().apply { inSampleSize = sample })
      if (decoded == null || maxOf(decoded.width, decoded.height) <= MAX_WIDGET_IMAGE_SIDE_PX) {
        decoded
      } else {
        val scale = MAX_WIDGET_IMAGE_SIDE_PX.toFloat() / maxOf(decoded.width, decoded.height)
        val scaled = Bitmap.createScaledBitmap(
          decoded,
          (decoded.width * scale).toInt().coerceAtLeast(1),
          (decoded.height * scale).toInt().coerceAtLeast(1),
          true,
        )
        if (scaled !== decoded) decoded.recycle()
        scaled
      }
    }
  }.getOrNull()
}
