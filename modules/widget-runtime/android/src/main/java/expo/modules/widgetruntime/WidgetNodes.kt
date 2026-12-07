package expo.modules.widgetruntime

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.widget.RemoteViews
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.action.actionParametersOf
import androidx.glance.action.clickable
import androidx.glance.appwidget.AndroidRemoteViews
import androidx.glance.appwidget.ExperimentalGlanceRemoteViewsApi
import androidx.glance.appwidget.action.actionRunCallback
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.cornerRadius
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.Column
import androidx.glance.layout.ContentScale
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.size
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextDecoration
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import org.json.JSONArray
import org.json.JSONObject

/** Renders one WidgetSpec node; unknown types from newer schemas are ignored. */
@OptIn(ExperimentalGlanceRemoteViewsApi::class)
@Composable
internal fun WidgetNodeView(
  node: JSONObject,
  data: JSONObject?,
  images: Map<String, Bitmap>,
  palette: WidgetPalette,
  context: Context,
  homeIntent: Intent,
  widgetId: String,
  compact: Boolean,
  transparentCanvas: Boolean = false,
) {
  when (node.optString("type")) {
    "column" -> {
      val children = node.optJSONArray("children") ?: JSONArray()
      var modifier = GlanceModifier.fillMaxWidth()
      if (node.optBoolean("surface", false) && !transparentCanvas) {
        modifier = modifier.background(palette.surface).cornerRadius(node.optInt("radiusDp", 16).coerceIn(0, 24).dp)
          .padding(if (compact) node.optInt("paddingDp", 8).coerceIn(0, 12).dp else node.optInt("paddingDp", 12).coerceIn(0, 24).dp)
      }
      Column(modifier = modifier) {
        for (index in 0 until minOf(children.length(), 10)) {
          if (index > 0) Spacer(GlanceModifier.height(if (compact) node.optInt("gap", 0).coerceIn(0, 8).dp else node.optInt("gap", 0).coerceIn(0, 64).dp))
          children.optJSONObject(index)?.let { WidgetNodeView(it, data, images, palette, context, homeIntent, widgetId, compact) }
        }
      }
    }
    "row" -> {
      val children = node.optJSONArray("children") ?: JSONArray()
      var modifier = GlanceModifier.fillMaxWidth()
      if (node.optBoolean("surface", false) && !transparentCanvas) {
        modifier = modifier.background(palette.surface).cornerRadius(node.optInt("radiusDp", 16).coerceIn(0, 24).dp)
          .padding(if (compact) node.optInt("paddingDp", 8).coerceIn(0, 12).dp else node.optInt("paddingDp", 12).coerceIn(0, 24).dp)
      }
      Row(modifier = modifier, verticalAlignment = Alignment.CenterVertically) {
        for (index in 0 until minOf(children.length(), 10)) {
          if (index > 0) Spacer(GlanceModifier.width(if (compact) node.optInt("gap", 0).coerceIn(0, 8).dp else node.optInt("gap", 0).coerceIn(0, 64).dp))
          children.optJSONObject(index)?.let { WidgetNodeView(it, data, images, palette, context, homeIntent, widgetId, compact) }
        }
      }
    }
    "text" -> {
      val style = node.optString("style", "body")
      val color = when (node.optString("colorToken")) { "muted" -> palette.muted; "accent" -> palette.accent; else -> if (style == "caption") palette.muted else palette.text }
      val weight = when (node.optString("weight")) { "bold" -> FontWeight.Bold; "medium" -> FontWeight.Medium; "normal" -> FontWeight.Normal; else -> if (style == "title") FontWeight.Bold else FontWeight.Normal }
      val requestedSize = node.optInt("fontSizeDp", if (style == "title") 17 else if (style == "caption") 10 else 14).coerceIn(10, 32)
      Text(template(node.optString("text"), data), style = textStyle(color, if (compact) minOf(requestedSize, 14) else requestedSize, weight, palette.fontFamily), maxLines = if (compact) 2 else 3)
    }
    "image" -> {
      val source = node.optString("source")
      val bitmap = images[source]
      if (bitmap != null) {
        val fit = if (node.optString("fit") == "contain") ContentScale.Fit else ContentScale.Crop
        val maxImageSize = if (compact) 40 else 240
        Image(
          ImageProvider(bitmap), node.optString("alt", "Widget image"),
          GlanceModifier.size(node.optInt("widthDp", 48).coerceIn(24, maxImageSize).dp, node.optInt("heightDp", 48).coerceIn(24, maxImageSize).dp)
            .cornerRadius(node.optInt("radiusDp", 12).coerceIn(0, 24).dp),
          fit,
        )
      } else {
        Text(node.optString("alt", "Image unavailable"), style = textStyle(palette.muted, 10, FontWeight.Normal, palette.fontFamily), maxLines = 1)
      }
    }
    "link" -> {
      val label = node.optString("label")
      val url = safeUrl(resolve(data, node.optString("urlBinding")))
      val modifier = if (url != null) GlanceModifier.clickable(actionStartActivity(openUrlIntent(url))) else GlanceModifier
      Text(label, modifier, style = TextStyle(color = ColorProvider(palette.accent), fontSize = 12.sp, fontWeight = FontWeight.Medium, fontFamily = palette.fontFamily, textDecoration = TextDecoration.Underline), maxLines = 1)
    }
    "clock" -> {
      val clockLayout = when (palette.fontKey) {
        "serif" -> R.layout.wr_clock_serif
        "monospace" -> R.layout.wr_clock_monospace
        else -> R.layout.wr_clock
      }
      val remoteViews = RemoteViews(context.packageName, clockLayout).apply {
        val format = node.optString("format", "12_hour")
        val seconds = node.optBoolean("showSeconds", false)
        val timeFormat = if (format == "24_hour") if (seconds) "HH:mm:ss" else "HH:mm" else if (seconds) "h:mm:ss a" else "h:mm a"
        setCharSequence(R.id.wr_clock_time, "setFormat12Hour", timeFormat)
        setCharSequence(R.id.wr_clock_time, "setFormat24Hour", timeFormat)
        setTextColor(R.id.wr_clock_time, palette.accent.toArgb())
        setViewVisibility(R.id.wr_clock_date, if (node.optBoolean("showDate", false)) android.view.View.VISIBLE else android.view.View.GONE)
        setCharSequence(R.id.wr_clock_date, "setFormat12Hour", "EEE, MMM d")
        setCharSequence(R.id.wr_clock_date, "setFormat24Hour", "EEE, MMM d")
        setTextColor(R.id.wr_clock_date, palette.muted.toArgb())
      }
      AndroidRemoteViews(remoteViews)
    }
    "metric" -> {
      Column {
        Text(resolve(data, node.optString("valueBinding")) ?: "–", style = textStyle(palette.accent, 26, FontWeight.Bold, palette.fontFamily), maxLines = 1)
        Text(node.optString("label"), style = textStyle(palette.muted, 10, FontWeight.Normal, palette.fontFamily), maxLines = 1)
      }
    }
    "progress" -> {
      val value = (resolve(data, node.optString("valueBinding"))?.toDoubleOrNull() ?: 0.0).coerceAtLeast(0.0)
      val max = node.optInt("maxValue", 100).coerceAtLeast(1)
      val width = node.optInt("widthDp", 128).coerceIn(50, 240)
      val height = node.optInt("heightDp", 7).coerceIn(3, 16)
      Column {
        if (node.optString("label").isNotBlank()) Text(node.optString("label"), style = textStyle(palette.muted, 10, FontWeight.Normal, palette.fontFamily), maxLines = 1)
        Box(modifier = GlanceModifier.width(width.dp).height(height.dp).background(palette.divider).cornerRadius((height / 2).coerceAtLeast(1).dp)) {
          val fill = (width * (value / max).coerceIn(0.0, 1.0)).toInt().coerceAtLeast(if (value > 0) 1 else 0)
          if (fill > 0) Box(modifier = GlanceModifier.width(fill.dp).height(height.dp).background(palette.accent).cornerRadius((height / 2).coerceAtLeast(1).dp)) {}
        }
      }
    }
    "device_info" -> {
      val metric = readDeviceMetric(context, node.optString("metric"))
      val label = node.optString("label").takeIf { it.isNotBlank() } ?: metric.label
      val display = node.optString("display").ifBlank {
        if (node.optString("metric") == "battery_level" || node.optString("metric") == "storage_used_percent") "progress" else "text"
      }
      when (display) {
        "progress" -> {
          val progress = metric.progress ?: 0
          val width = node.optInt("widthDp", 128).coerceIn(50, 240)
          val height = node.optInt("heightDp", 7).coerceIn(3, 16)
          Column {
            Row(verticalAlignment = Alignment.CenterVertically) {
              Text(label, style = textStyle(palette.muted, 10, FontWeight.Normal, palette.fontFamily), maxLines = 1)
              Text(metric.value, style = textStyle(palette.text, 10, FontWeight.Medium, palette.fontFamily), maxLines = 1)
            }
            Box(modifier = GlanceModifier.width(width.dp).height(height.dp).background(palette.divider).cornerRadius((height / 2).coerceAtLeast(1).dp)) {
              val fill = (width * progress / 100.0).toInt().coerceAtLeast(if (progress > 0) 1 else 0)
              if (fill > 0) Box(modifier = GlanceModifier.width(fill.dp).height(height.dp).background(palette.accent).cornerRadius((height / 2).coerceAtLeast(1).dp)) {}
            }
          }
        }
        "metric" -> Column {
          Text(metric.value, style = textStyle(palette.accent, 24, FontWeight.Bold, palette.fontFamily), maxLines = 1)
          Text(label, style = textStyle(palette.muted, 10, FontWeight.Normal, palette.fontFamily), maxLines = 1)
        }
        else -> Row(verticalAlignment = Alignment.CenterVertically) {
          Text(label, style = textStyle(palette.muted, 11, FontWeight.Normal, palette.fontFamily), maxLines = 1)
          Text(metric.value, style = textStyle(palette.text, 12, FontWeight.Medium, palette.fontFamily), maxLines = 1)
        }
      }
    }
    "list" -> {
      val items = data?.optJSONObject(node.optString("source"))?.optJSONArray("items") ?: JSONArray()
      val requestedCount = node.optInt("maxItems", 3).coerceIn(1, 5)
      val count = minOf(items.length(), if (compact) 1 else requestedCount, 5)
      if (count == 0) {
        Text(if (data == null) "Loading…" else "Nothing here", style = textStyle(palette.muted, 10, FontWeight.Normal, palette.fontFamily), maxLines = 1)
      } else {
        Column(modifier = GlanceModifier.fillMaxWidth()) {
          for (index in 0 until count) {
            val item = items.optJSONObject(index) ?: continue
            val title = item.optString("title", "Untitled")
            val url = safeUrl(item.optString("url"))
            val modifier = if (url != null) GlanceModifier.clickable(actionStartActivity(openUrlIntent(url))).fillMaxWidth() else GlanceModifier.fillMaxWidth()
            Column(modifier = modifier.padding(vertical = 3.dp)) {
              Text(title, style = textStyle(palette.text, 13, FontWeight.Bold, palette.fontFamily), maxLines = 1)
              val repo = item.optString("repo")
              val number = item.optInt("number", 0)
              val meta = if (number > 0) "$repo#$number" else repo.ifBlank { item.optString("author") }
              if (meta.isNotBlank()) Text(meta, style = textStyle(palette.muted, 10, FontWeight.Normal, palette.fontFamily), maxLines = 1)
            }
          }
        }
      }
    }
    "streak_chart" -> StreakChart(node, data, palette)
    "divider" -> Box(GlanceModifier.fillMaxWidth().height(1.dp).background(palette.divider)) {}
    "spacer" -> Spacer(GlanceModifier.height(node.optInt("sizeDp", 8).coerceIn(1, 64).dp))
    "button" -> {
      val label = template(node.optString("label"), data)
      val action = node.optJSONObject("action")
      val actionType = action?.optString("type")
      val url = if (actionType == "open_url") safeUrl(resolve(data, action?.optString("urlBinding") ?: "")) else null
      var modifier = GlanceModifier
        .background(palette.accent)
        .cornerRadius(20.dp)
      modifier = when (actionType) {
        "lock_screen" -> modifier.clickable(actionRunCallback<LockScreenAction>())
        "refresh" -> modifier.clickable(
          actionRunCallback<RefreshWidgetAction>(
            actionParametersOf(REFRESH_WIDGET_ID_KEY to widgetId),
          ),
        )
        "open_url" -> modifier.clickable(actionStartActivity(url?.let(::openUrlIntent) ?: homeIntent))
        else -> modifier.clickable(actionStartActivity(homeIntent))
      }
      Box(
        modifier = modifier
          .height(if (compact) 40.dp else 48.dp)
          .padding(horizontal = 16.dp),
        contentAlignment = Alignment.Center,
      ) {
        Text(label, style = textStyle(Color(materialOnColor(palette.accent.toArgb())), 14, FontWeight.Medium, palette.fontFamily), maxLines = 1)
      }
    }
    "toggle" -> {
      val isOn = node.optBoolean("isOn", false)
      Row(verticalAlignment = Alignment.CenterVertically) {
        Text(node.optString("label"), style = textStyle(palette.text, 12, FontWeight.Medium, palette.fontFamily), maxLines = 1)
        Spacer(GlanceModifier.width(8.dp))
        Box(
          modifier = GlanceModifier.width(34.dp).height(20.dp)
            .background(if (isOn) palette.accent else palette.divider).cornerRadius(10.dp),
          contentAlignment = if (isOn) Alignment.CenterEnd else Alignment.CenterStart,
        ) {
          Box(GlanceModifier.padding(3.dp).size(14.dp).background(Color.White).cornerRadius(7.dp)) {}
        }
      }
    }
    "slider" -> {
      val min = node.optInt("minValue", 0)
      val max = node.optInt("maxValue", 100).coerceAtLeast(min + 1)
      val value = resolve(data, node.optString("valueBinding"))?.toDoubleOrNull()?.toInt()?.coerceIn(min, max) ?: min
      val width = if (compact) 96 else 144
      val height = 6
      val fill = ((width * (value - min).toFloat() / (max - min)).toInt()).coerceIn(0, width)
      Column {
        Text("${node.optString("label")}: $value", style = textStyle(palette.muted, 10, FontWeight.Normal, palette.fontFamily), maxLines = 1)
        Box(GlanceModifier.width(width.dp).height(height.dp).background(palette.divider).cornerRadius(3.dp)) {
          if (fill > 0) Box(GlanceModifier.width(fill.dp).height(height.dp).background(palette.accent).cornerRadius(3.dp)) {}
        }
      }
    }
    "chip" -> {
      val selected = node.optBoolean("isSelected", false)
      val background = if (selected) palette.accent else palette.surface
      val foreground = if (selected) Color(materialOnColor(background.toArgb())) else palette.muted
      Box(
        modifier = GlanceModifier.background(background).cornerRadius(18.dp).padding(horizontal = 10.dp, vertical = 6.dp),
        contentAlignment = Alignment.Center,
      ) {
        Text(node.optString("label"), style = textStyle(foreground, 11, FontWeight.Medium, palette.fontFamily), maxLines = 1)
      }
    }
    "shape" -> {
      var width = node.optInt("widthDp", 32).coerceIn(1, 240)
      var height = node.optInt("heightDp", 32).coerceIn(1, 240)
      val shape = node.optString("shape")
      if (shape == "circle") {
        val diameter = minOf(width, height)
        width = diameter
        height = diameter
      }
      val color = when (node.optString("colorToken", "accent")) {
        "background" -> palette.background
        "surface" -> palette.surface
        "text" -> palette.text
        "muted" -> palette.muted
        "border" -> palette.divider
        else -> palette.accent
      }
      val radius = when (shape) {
        "circle" -> minOf(width, height) / 2
        "pill" -> minOf(width, height) / 2
        "rounded_rectangle" -> minOf(12, minOf(width, height) / 4)
        else -> 0
      }
      Box(
        modifier = GlanceModifier.size(width.dp, if (shape == "line") maxOf(2, height).dp else height.dp)
          .background(color).cornerRadius(radius.dp),
      ) {}
    }
    "badge" -> {
      val (background, foreground) = when (node.optString("tone")) {
        "success" -> Color(0xFF1B5E20) to Color.White
        "warning" -> Color(0xFFF9A825) to Color(0xFF211F1A)
        "danger" -> Color(0xFFB3261E) to Color.White
        "info" -> Color(0xFF1565C0) to Color.White
        else -> palette.surface to palette.text
      }
      Box(
        modifier = GlanceModifier.background(background).cornerRadius(18.dp).padding(horizontal = 9.dp, vertical = 5.dp),
        contentAlignment = Alignment.Center,
      ) {
        Text(node.optString("label"), style = textStyle(foreground, 10, FontWeight.Medium, palette.fontFamily), maxLines = 1)
      }
    }
  }
}

@Composable
private fun StreakChart(node: JSONObject, data: JSONObject?, palette: WidgetPalette) {
  val summary = data?.optJSONObject(node.optString("source"))?.optJSONObject("contributions")
  val days = summary?.optJSONArray("days") ?: JSONArray()
  val current = summary?.optInt("currentStreak", 0)
  val best = summary?.optInt("longestStreak", 0)
  val total = summary?.optInt("total", 0)
  val levels = listOf(
    palette.divider,
    Color(android.graphics.Color.parseColor("#0E4429")),
    Color(android.graphics.Color.parseColor("#006D32")),
    Color(android.graphics.Color.parseColor("#26A641")),
    Color(android.graphics.Color.parseColor("#39D353")),
  )
  Column(modifier = GlanceModifier.fillMaxWidth()) {
    Text(
      if (current == null) "–" else "$current day${if (current == 1) "" else "s"}",
      style = textStyle(palette.accent, 22, FontWeight.Bold, palette.fontFamily),
      maxLines = 1,
    )
    Text(
      if (best == null) "Current streak · best –" else "Current streak · best $best",
      style = textStyle(palette.muted, 10, FontWeight.Normal, palette.fontFamily),
      maxLines = 1,
    )
    Spacer(GlanceModifier.height(7.dp))
    for (row in 0 until 4) {
      Row {
        for (column in 0 until 7) {
          val index = row * 7 + column
          val level = days.optJSONObject(index)?.optInt("level", 0)?.coerceIn(0, 4) ?: 0
          Box(
            modifier = GlanceModifier
              .padding(end = 3.dp, bottom = 3.dp)
              .size(9.dp)
              .background(levels[level])
              .cornerRadius(2.dp),
          ) {}
        }
      }
    }
    Text(
      if (total == null) "Contribution data will appear here" else "Past year · $total contributions",
      style = textStyle(palette.muted, 10, FontWeight.Normal, palette.fontFamily),
      maxLines = 1,
    )
  }
}
