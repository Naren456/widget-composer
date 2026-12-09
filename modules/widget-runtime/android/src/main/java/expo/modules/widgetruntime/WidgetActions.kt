package expo.modules.widgetruntime

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.util.Log
import androidx.glance.GlanceId
import androidx.glance.action.ActionParameters
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.action.ActionCallback

internal val REFRESH_WIDGET_ID_KEY = ActionParameters.Key<String>("widgetId")
internal val NEWS_SOURCE_ID_KEY = ActionParameters.Key<String>("newsSourceId")
internal val NEWS_DIRECTION_KEY = ActionParameters.Key<String>("direction")

/** Refreshes one widget's data in the background. */
class RefreshWidgetAction : ActionCallback {
  override suspend fun onAction(context: Context, glanceId: GlanceId, parameters: ActionParameters) {
    val widgetId = parameters[REFRESH_WIDGET_ID_KEY]
    if (widgetId.isNullOrBlank()) {
      Log.e(ComposerWidgetProvider.TAG, "Ignoring Glance refresh action without a widget id.")
      return
    }
    WidgetRefreshWorker.enqueue(context, widgetId)
  }
}

/** Pages a news source forward or back, then redraws the widget. */
class NewsSlideAction : ActionCallback {
  override suspend fun onAction(context: Context, glanceId: GlanceId, parameters: ActionParameters) {
    val sourceId = parameters[NEWS_SOURCE_ID_KEY]
    val direction = parameters[NEWS_DIRECTION_KEY]
    if (sourceId.isNullOrBlank()) return
    val step = when (direction) {
      "next" -> 1
      "previous" -> -1
      else -> return
    }

    val manager = GlanceAppWidgetManager(context)
    val appWidgetId = manager.getAppWidgetId(glanceId)
    val store = WidgetStore(context)
    val widgetId = store.boundWidget(appWidgetId) ?: return
    val items = store.get(widgetId)?.optJSONObject("data")?.optJSONObject(sourceId)?.optJSONArray("items")
    val count = minOf(items?.length() ?: 0, 5)
    if (count < 2) return

    store.advanceNewsPage(appWidgetId, count, step)
    GlanceWidgetUpdates.update(context, appWidgetId)
  }
}

/** Locks the screen when device-admin is active, otherwise opens the setup screen in the app. */
internal class LockScreenAction : ActionCallback {
  override suspend fun onAction(context: Context, glanceId: GlanceId, parameters: ActionParameters) {
    val manager = context.getSystemService(Context.DEVICE_POLICY_SERVICE) as android.app.admin.DevicePolicyManager
    val admin = ComponentName(context, LockScreenAdminReceiver::class.java)
    if (manager.isAdminActive(admin)) {
      manager.lockNow()
      return
    }

    val intent = Intent(Intent.ACTION_VIEW, Uri.parse("web2widgets://home?lockSetup=true&ts=${System.currentTimeMillis()}"))
      .setPackage(context.packageName)
      .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    context.startActivity(intent)
  }
}
