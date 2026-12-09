package expo.modules.widgetruntime

import org.json.JSONObject

/**
 * Structural safety checks for untrusted/generated WidgetSpec payloads.
 *
 * This does not rewrite or migrate older schema versions. Legacy versions receive
 * structural validation only so historical fields remain backward compatible.
 */
internal object WidgetSpecValidator {
  private const val MAX_DEPTH = 8
  private const val MAX_NODES = 64
  private const val MAX_CHILDREN = 12
  private const val MAX_NAME_LENGTH = 100

  data class Issue(val code: String, val path: String, val message: String) {
    override fun toString(): String = "$code at $path: $message"
  }

  data class Result(val errors: List<Issue>, val warnings: List<Issue>) {
    val isValid: Boolean get() = errors.isEmpty()
  }

  fun validatePayload(payload: JSONObject): Result {
    val errors = mutableListOf<Issue>()
    val warnings = mutableListOf<Issue>()
    val spec = payload.optJSONObject("spec")
    if (spec == null) {
      errors += Issue("MISSING_SPEC", "$.spec", "Expected a WidgetSpec object.")
      return Result(errors, warnings)
    }

    val schemaNumber = spec.opt("schemaVersion") as? Number
    val schemaVersion = schemaNumber?.toInt()
    if (schemaNumber == null || schemaVersion == null || schemaNumber.toDouble() != schemaVersion.toDouble()) {
      errors += Issue("INVALID_SCHEMA_VERSION", "$.spec.schemaVersion", "Expected an integer schema version.")
      return Result(errors, warnings)
    }
    if (schemaVersion !in WidgetContract.SUPPORTED_SCHEMA_VERSIONS) {
      errors += Issue(
        "UNSUPPORTED_SCHEMA_VERSION",
        "$.spec.schemaVersion",
        "Supported versions are ${WidgetContract.SUPPORTED_SCHEMA_VERSIONS.minOrNull()} through ${WidgetContract.CURRENT_SCHEMA_VERSION}.",
      )
      return Result(errors, warnings)
    }

    val name = spec.opt("name")
    if (name !is String || name.isBlank() || name.length > MAX_NAME_LENGTH) {
      errors += Issue("INVALID_WIDGET_NAME", "$.spec.name", "Expected a non-empty string of at most $MAX_NAME_LENGTH characters.")
    }

    val root = spec.optJSONObject("root")
    if (root == null) {
      errors += Issue("MISSING_ROOT", "$.spec.root", "Expected a root component object.")
      return Result(errors, warnings)
    }

    validateNode(root, "$.spec.root", 0, schemaVersion, intArrayOf(0), errors, warnings)
    return Result(errors, warnings)
  }

  private fun validateNode(
    node: JSONObject,
    path: String,
    depth: Int,
    schemaVersion: Int,
    counter: IntArray,
    errors: MutableList<Issue>,
    warnings: MutableList<Issue>,
  ) {
    counter[0] += 1
    if (counter[0] > MAX_NODES) {
      errors += Issue("NODE_LIMIT_EXCEEDED", path, "Widget trees may contain at most $MAX_NODES nodes.")
      return
    }
    if (depth > MAX_DEPTH) {
      errors += Issue("TREE_DEPTH_EXCEEDED", path, "Widget trees may be at most $MAX_DEPTH levels deep.")
      return
    }

    val type = node.opt("type") as? String
    if (type.isNullOrBlank()) {
      errors += Issue("MISSING_COMPONENT_TYPE", "$path.type", "Expected a component type string.")
      return
    }
    if (type !in WidgetContract.COMPONENT_TYPES) {
      warnings += Issue("UNKNOWN_COMPONENT", "$path.type", "Unsupported component '$type' will be skipped by the renderer.")
      return
    }

    // Do not impose today's property requirements on historical schema versions.
    if (schemaVersion == WidgetContract.CURRENT_SCHEMA_VERSION) {
      validateCurrentNodeProperties(type, node, path, errors)
    }

    if (type == "row" || type == "column") {
      val children = node.optJSONArray("children")
      if (children == null) {
        errors += Issue("INVALID_CHILDREN", "$path.children", "Row and column components require a children array.")
        return
      }
      if (children.length() !in 1..MAX_CHILDREN) {
        errors += Issue("INVALID_CHILD_COUNT", "$path.children", "Expected between 1 and $MAX_CHILDREN child components.")
        return
      }
      for (index in 0 until children.length()) {
        val child = children.optJSONObject(index)
        if (child == null) {
          errors += Issue("INVALID_CHILD", "$path.children[$index]", "Expected a component object.")
        } else {
          validateNode(child, "$path.children[$index]", depth + 1, schemaVersion, counter, errors, warnings)
        }
      }
    }
  }

  private fun validateCurrentNodeProperties(
    type: String,
    node: JSONObject,
    path: String,
    errors: MutableList<Issue>,
  ) {
    fun requiredString(key: String) {
      val value = node.opt(key)
      if (value !is String || value.isBlank()) {
        errors += Issue("INVALID_PROPERTY", "$path.$key", "Expected a non-empty string.")
      }
    }

    fun requiredNumber(key: String, minimum: Double? = null) {
      val value = node.opt(key) as? Number
      if (value == null || (minimum != null && value.toDouble() < minimum)) {
        errors += Issue("INVALID_PROPERTY", "$path.$key", "Expected a valid numeric value.")
      }
    }

    when (type) {
      "column", "row", "divider" -> Unit
      "text" -> requiredString("text")
      "image" -> requiredString("source")
      "link" -> { requiredString("label"); requiredString("urlBinding") }
      "clock" -> if ((node.opt("format") as? String) !in setOf("12_hour", "24_hour")) {
        errors += Issue("INVALID_PROPERTY", "$path.format", "Expected 12_hour or 24_hour.")
      }
      "metric" -> { requiredString("label"); requiredString("valueBinding") }
      "progress" -> { requiredString("valueBinding"); requiredNumber("maxValue", 1.0) }
      "device_info" -> requiredString("metric")
      "list" -> { requiredString("source"); requiredNumber("maxItems", 1.0) }
      "streak_chart" -> requiredString("source")
      "spacer" -> requiredNumber("sizeDp", 1.0)
      "button" -> {
        requiredString("label")
        val action = node.optJSONObject("action")
        if (action == null || action.optString("type") !in WidgetContract.ACTION_TYPES) {
          errors += Issue("INVALID_ACTION", "$path.action", "Expected a supported widget action.")
        }
      }
      "toggle" -> {
        requiredString("label")
        requiredString("valueBinding")
        if (node.opt("isOn") !is Boolean) errors += Issue("INVALID_PROPERTY", "$path.isOn", "Expected a boolean.")
      }
      "slider" -> {
        requiredString("label")
        requiredString("valueBinding")
        requiredNumber("minValue")
        requiredNumber("maxValue")
        val min = (node.opt("minValue") as? Number)?.toDouble()
        val max = (node.opt("maxValue") as? Number)?.toDouble()
        if (min != null && max != null && max <= min) {
          errors += Issue("INVALID_RANGE", "$path.maxValue", "maxValue must be greater than minValue.")
        }
      }
      "chip" -> {
        requiredString("label")
        requiredString("valueBinding")
        if (node.opt("isSelected") !is Boolean) errors += Issue("INVALID_PROPERTY", "$path.isSelected", "Expected a boolean.")
      }
      "shape" -> {
        requiredString("shape")
        requiredNumber("widthDp", 1.0)
        requiredNumber("heightDp", 1.0)
      }
      "badge" -> { requiredString("label"); requiredString("tone") }
    }
  }
}
