// Generated from the backend WidgetSpec registries. Do not edit by hand.
package expo.modules.widgetruntime

internal object WidgetContract {
  const val CURRENT_SCHEMA_VERSION = 12
  const val SCHEMA_SHA256 = "a64297f1016c61d9125bad712264a65957bc8531dd111a7a46a70125660f5db3"
  val SUPPORTED_SCHEMA_VERSIONS = setOf(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12)
  val COMPONENT_TYPES = setOf("column", "row", "text", "image", "link", "clock", "metric", "progress", "device_info", "list", "streak_chart", "divider", "spacer", "button", "toggle", "slider", "chip", "shape", "badge")
  val ACTION_TYPES = setOf("open_url", "open_app", "refresh", "lock_screen")
  val PROVIDER_IDS = setOf("github", "website", "news", "android_device_info", "clock")
  val RENDERER_IDS = setOf("android-glance-v1", "android-remoteviews-v1")
}
