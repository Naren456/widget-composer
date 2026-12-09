package expo.modules.widgetruntime

import org.json.JSONObject

/**
 * Renderer-neutral representation of a WidgetSpec tree.
 *
 * Both Glance and RemoteViews consume this exact tree, so child traversal and
 * component identity cannot drift between the primary and fallback renderers.
 * The original JSON object is retained for component-specific properties and must be treated as read-only.
 */
internal data class WidgetRenderNode(
  val type: String,
  val spec: JSONObject,
  val children: List<WidgetRenderNode>,
) {
  companion object {
    fun fromJson(root: JSONObject): WidgetRenderNode = parse(root, 1, intArrayOf(0))

    private fun parse(node: JSONObject, depth: Int, count: IntArray): WidgetRenderNode {
      require(depth <= MAX_DEPTH) { "WidgetSpec tree exceeds $MAX_DEPTH levels." }
      count[0] += 1
      require(count[0] <= MAX_NODES) { "WidgetSpec tree exceeds $MAX_NODES nodes." }

      val type = node.optString("type")
      val children = if (type == "row" || type == "column") {
        val array = node.optJSONArray("children")
        require(array != null) { "Container node requires a children array." }
        require(array.length() in 1..MAX_CHILDREN) { "Container node has an invalid child count." }
        (0 until array.length()).map { index ->
          val child = array.optJSONObject(index)
            ?: throw IllegalArgumentException("WidgetSpec child at index $index is not an object.")
          parse(child, depth + 1, count)
        }
      } else {
        emptyList()
      }
      return WidgetRenderNode(type, node, children)
    }

    private const val MAX_DEPTH = 6
    private const val MAX_NODES = 40
    private const val MAX_CHILDREN = 12
  }
}
