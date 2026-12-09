package expo.modules.widgetruntime

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.util.Log
import android.widget.RemoteViews
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.glance.ColorFilter
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.LocalSize
import androidx.glance.action.actionParametersOf
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.SizeMode
import androidx.glance.appwidget.action.actionRunCallback
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.Column
import androidx.glance.layout.ContentScale
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.size
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import org.json.JSONArray
import org.json.JSONObject

/** Declarative Android home-screen renderer for the same validated WidgetSpec. */
internal class ComposerGlanceWidget : GlanceAppWidget() {
  override val sizeMode = SizeMode.Exact

  override suspend fun provideGlance(context: Context, id: androidx.glance.GlanceId) {
    val appWidgetId = GlanceAppWidgetManager(context).getAppWidgetId(id)
    val store = WidgetStore(context)
    val widgetId = store.boundWidget(appWidgetId) ?: store.latestId()?.also { store.bind(appWidgetId, it) }
    val payload = widgetId?.let(store::get)
    val transparentCanvas = widgetId?.let(store::hasTransparentBackground) ?: false
    val spec = payload?.optJSONObject("spec")
    val schemaVersion = spec?.optInt("schemaVersion") ?: 0
    // Future schema versions may add fields or node types; known nodes remain renderable.
    val invalidSchemaVersion = schemaVersion < 1
    val data = payload?.optJSONObject("data")
    val newsSourceId = spec?.optJSONArray("dataSources")?.let { sources ->
      (0 until sources.length()).firstNotNullOfOrNull { index ->
        sources.optJSONObject(index)?.takeIf { it.optString("connector") == "news" }
          ?.optString("id")?.takeIf(String::isNotBlank)
      }
    }
    val newsItems = newsSourceId?.let { data?.optJSONObject(it)?.optJSONArray("items") }
    val newsCount = minOf(newsItems?.length() ?: 0, 5)
    val newsPage = if (newsCount > 0) store.newsPage(appWidgetId).mod(newsCount) else 0
    val renderData = if (data != null && newsSourceId != null && newsCount > 0) {
      runCatching {
        JSONObject(data.toString()).apply {
          val source = optJSONObject(newsSourceId)
          val selectedItem = newsItems?.optJSONObject(newsPage)
          if (source != null && selectedItem != null) {
            source.put("items", JSONArray().put(selectedItem))
            source.put("count", 1)
          }
        }
      }.getOrDefault(data)
    } else data
    val presentation = spec?.optJSONObject("presentation")
    val palette = WidgetPalette.from(
      context,
      presentation?.optString("theme") ?: "dark",
      presentation?.optString("fontFamily") ?: "sans",
      presentation?.optJSONObject("palette"),
    )
    val backgroundAssetId = presentation?.optString("backgroundImageAssetId")?.takeIf { !transparentCanvas && it.isNotBlank() && it != "null" }
    val images = if (spec != null) decodeImages(spec.optJSONObject("root"), renderData, backgroundAssetId) else emptyMap()
    val homeIntent = Intent(Intent.ACTION_VIEW, Uri.parse("web2widgets://home?widget=${Uri.encode(widgetId.orEmpty())}"))
      .setPackage(context.packageName)
      .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    val refreshAction = actionRunCallback<RefreshWidgetAction>(
      actionParametersOf(REFRESH_WIDGET_ID_KEY to widgetId.orEmpty()),
    )
    provideContent {
      val widgetSize = LocalSize.current
      val compact = widgetSize.width < 180.dp || widgetSize.height < 110.dp
      val veryCompact = widgetSize.width < 140.dp || widgetSize.height < 90.dp
      val outerPadding = if (compact) 8.dp else 16.dp
      Box(
        modifier = GlanceModifier
          .fillMaxSize()
          .background(if (transparentCanvas) Color.Transparent else palette.background)
          .cornerRadius(24.dp)
          .clickable(actionStartActivity(homeIntent))
          .padding(outerPadding),
        contentAlignment = Alignment.TopStart,
      ) {
        backgroundAssetId?.let { assetId ->
          images["asset_$assetId"]?.let { bitmap ->
            Image(ImageProvider(bitmap), null, GlanceModifier.fillMaxSize(), ContentScale.Crop)
          }
        }
        if (spec == null) {
          Text("Create a widget in WidgetComposer first", style = textStyle(palette.muted, 13, FontWeight.Normal, palette.fontFamily))
        } else if (invalidSchemaVersion) {
          Text("Update WidgetComposer to view this widget", style = textStyle(palette.muted, 13, FontWeight.Normal, palette.fontFamily))
        } else {
          val root = spec.optJSONObject("root")
          val widgetName = spec.optString("name", "Widget")
          val showHeaderTitle = !veryCompact && !hasLeadingTitle(root, widgetName, renderData)
          Column(modifier = GlanceModifier.fillMaxWidth()) {
            Row(verticalAlignment = Alignment.CenterVertically) {
              if (showHeaderTitle) {
                Box(
                  modifier = GlanceModifier.width(4.dp).height(16.dp).background(palette.accent).cornerRadius(2.dp),
                ) {}
                Spacer(GlanceModifier.width(8.dp))
                Text(widgetName, style = textStyle(palette.text, 14, FontWeight.Medium, palette.fontFamily), maxLines = 1)
                Spacer(GlanceModifier.width(10.dp))
              }
              Image(
                provider = ImageProvider(R.drawable.wr_refresh),
                contentDescription = "Refresh widget data",
                colorFilter = ColorFilter.tint(androidx.glance.unit.ColorProvider(palette.accent)),
                modifier = GlanceModifier.size(if (compact) 32.dp else 36.dp)
                  .clickable(refreshAction)
                  .padding(if (compact) 7.dp else 9.dp),
              )
            }
            if (showHeaderTitle || !veryCompact) {
              Spacer(GlanceModifier.height(if (compact) 4.dp else 8.dp))
            }
            if (root != null) {
              WidgetNodeView(WidgetRenderNode.fromJson(root), renderData, images, palette, context, homeIntent, widgetId.orEmpty(), compact, transparentCanvas)
            }
            if (newsCount > 1 && newsSourceId != null) {
              Spacer(GlanceModifier.height(if (compact) 4.dp else 8.dp))
              Row(verticalAlignment = Alignment.CenterVertically) {
                Text("${newsPage + 1} / $newsCount", style = textStyle(palette.muted, 10, FontWeight.Medium, palette.fontFamily))
                Spacer(GlanceModifier.width(8.dp))
                NewsPageButton("‹", "previous", newsSourceId, palette)
                Spacer(GlanceModifier.width(4.dp))
                NewsPageButton("›", "next", newsSourceId, palette)
              }
            }
            if (!compact && payload?.optBoolean("sample", false) == true) {
              Spacer(GlanceModifier.height(5.dp))
              Text("Sample data", style = textStyle(palette.muted, 9, FontWeight.Normal, palette.fontFamily), maxLines = 1)
            }
          }
        }
      }
    }
  }

  override fun onCompositionError(
    context: Context,
    glanceId: androidx.glance.GlanceId,
    appWidgetId: Int,
    throwable: Throwable,
  ) {
    Log.e(ComposerWidgetProvider.TAG, "Glance render failed for widget instance $appWidgetId", throwable)
    val store = WidgetStore(context)
    val widgetId = store.boundWidget(appWidgetId) ?: store.latestId()
    val payload = widgetId?.let(store::get)
    val fallback = if (widgetId != null && payload != null) {
      runCatching { WidgetRenderer(context, appWidgetId, widgetId, payload).render() }
        .getOrElse { RemoteViews(context.packageName, R.layout.widget_runtime_root) }
    } else {
      RemoteViews(context.packageName, R.layout.widget_runtime_root)
    }
    android.appwidget.AppWidgetManager.getInstance(context).updateAppWidget(appWidgetId, fallback)
  }
}

@Composable
private fun NewsPageButton(label: String, direction: String, sourceId: String, palette: WidgetPalette) {
  val action = actionRunCallback<NewsSlideAction>(
    actionParametersOf(NEWS_SOURCE_ID_KEY to sourceId, NEWS_DIRECTION_KEY to direction),
  )
  Box(
    modifier = GlanceModifier.size(28.dp).background(palette.surface).cornerRadius(14.dp).clickable(action),
    contentAlignment = Alignment.Center,
  ) {
    Text(label, style = textStyle(palette.text, 18, FontWeight.Medium, palette.fontFamily))
  }
}


/**
 * Returns true when the first visible text in the widget's leading container
 * already repeats the widget name. This prevents a second title row.
 */
private fun hasLeadingTitle(root: JSONObject?, widgetName: String, data: JSONObject?): Boolean {
  if (root == null || widgetName.isBlank()) return false
  val leadingText = findLeadingText(root) ?: return false
  return template(leadingText.optString("text"), data)
    .trim()
    .equals(widgetName.trim(), ignoreCase = true)
}

private fun findLeadingText(node: JSONObject): JSONObject? {
  when (node.optString("type")) {
    "text" -> return node
    "row", "column" -> {
      val children = node.optJSONArray("children") ?: return null
      for (index in 0 until children.length()) {
        val child = children.optJSONObject(index) ?: continue
        when (child.optString("type")) {
          "spacer", "divider" -> Unit
          "text" -> return child
          "row", "column" -> findLeadingText(child)?.let { return it }
          else -> return null
        }
      }
    }
  }
  return null
}
