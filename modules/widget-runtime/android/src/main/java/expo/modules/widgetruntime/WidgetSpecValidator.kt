package expo.modules.widgetruntime

import org.json.JSONArray
import org.json.JSONObject

/**
 * Structural safety checks for untrusted/generated WidgetSpec payloads.
 *
 * This does not rewrite or migrate older schema versions. Legacy versions receive
 * structural validation only so historical fields remain backward compatible.
 */
internal object WidgetSpecValidator {
  private const val MAX_DEPTH = 6
  private const val MAX_NODES = 40
  private const val MAX_CHILDREN = 12
  private const val MAX_NAME_LENGTH = 40
  private const val MAX_DATA_SOURCES = 3
  private const val MAX_SPEC_BYTES = 16_000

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

    if (spec.toString().toByteArray(Charsets.UTF_8).size > MAX_SPEC_BYTES) {
      errors += Issue("SPEC_SIZE_LIMIT_EXCEEDED", "$.spec", "WidgetSpec must be at most $MAX_SPEC_BYTES UTF-8 bytes.")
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

    val presentation = spec.optJSONObject("presentation")
    if (presentation == null) {
      errors += Issue("MISSING_PRESENTATION", "$.spec.presentation", "Expected a presentation object.")
    } else {
      validatePresentation(presentation, schemaVersion, errors)
    }

    val dataSources = spec.optJSONArray("dataSources")
    if (dataSources == null) {
      errors += Issue("MISSING_DATA_SOURCES", "$.spec.dataSources", "Expected a dataSources array.")
    } else {
      validateDataSources(dataSources, schemaVersion, errors)
    }

    val root = spec.optJSONObject("root")
    if (root == null) {
      errors += Issue("MISSING_ROOT", "$.spec.root", "Expected a root component object.")
      return Result(errors, warnings)
    }

    validateNode(root, "$.spec.root", 1, schemaVersion, intArrayOf(0), errors, warnings)
    if (dataSources != null) {
      validateSemantics(root, dataSources, errors)
    }
    return Result(errors, warnings)
  }

  private fun validatePresentation(
    presentation: JSONObject,
    schemaVersion: Int,
    errors: MutableList<Issue>,
  ) {
    fun issue(key: String, message: String) {
      errors += Issue("INVALID_PRESENTATION", "$.spec.presentation.$key", message)
    }
    if (presentation.optString("theme") !in setOf("light", "dark", "system")) issue("theme", "Expected light, dark, or system.")
    val refresh = presentation.opt("refreshMinutes") as? Number
    if (refresh == null || refresh.toDouble() % 1.0 != 0.0 || refresh.toInt() !in 15..1440) {
      issue("refreshMinutes", "Expected an integer from 15 to 1440.")
    }
    if (presentation.has("fontFamily") && presentation.optString("fontFamily") !in setOf("sans", "serif", "monospace")) {
      issue("fontFamily", "Unsupported font family.")
    }
    if (presentation.has("themeVariant") && presentation.optString("themeVariant") !in setOf("mui-light", "mui-dark", "light", "dark")) {
      issue("themeVariant", "Unsupported theme variant.")
    }
    if (schemaVersion >= 6 && presentation.optJSONObject("palette") == null) {
      issue("palette", "A palette is required by WidgetSpec v6 and later.")
    }
    if (schemaVersion < 6 && presentation.has("palette")) issue("palette", "Palette tokens require WidgetSpec v6.")
    if (schemaVersion < 4 && presentation.has("fontFamily")) issue("fontFamily", "fontFamily requires WidgetSpec v4.")
    if (schemaVersion < 9 && presentation.has("backgroundImageAssetId")) issue("backgroundImageAssetId", "Background images require WidgetSpec v9.")
    if (schemaVersion < 11 && (
      presentation.has("designSystem") || presentation.has("seedColor") || presentation.has("colorSchemes")
    )) issue("designSystem", "Semantic design tokens require WidgetSpec v11.")
    presentation.optJSONObject("palette")?.let { palette ->
      for (key in listOf("background", "surface", "text", "muted", "accent", "border")) {
        if (!isHexColor(palette.opt(key))) issue("palette.$key", "Expected a six-digit hex color.")
      }
    }
    if (schemaVersion >= 11 && presentation.optString("designSystem") != "material3-expressive") {
      issue("designSystem", "WidgetSpec v11 and later require material3-expressive.")
    }
    if (schemaVersion >= 11) {
      val schemes = presentation.optJSONObject("colorSchemes")
      if (schemes == null || schemes.optJSONObject("light") == null || schemes.optJSONObject("dark") == null) {
        issue("colorSchemes", "WidgetSpec v11 and later require light and dark color schemes.")
      } else {
        for (mode in listOf("light", "dark")) {
          val scheme = schemes.optJSONObject(mode)!!
          for (key in scheme.keys()) if (!isHexColor(scheme.opt(key))) {
            issue("colorSchemes.$mode.$key", "Expected a six-digit hex color.")
          }
        }
      }
    }
    if (presentation.has("seedColor") && !isHexColor(presentation.opt("seedColor"))) issue("seedColor", "Expected a six-digit hex color.")
    if (presentation.has("backgroundImageAssetId") &&
      !Regex("^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89aAbB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$").matches(presentation.optString("backgroundImageAssetId"))
    ) issue("backgroundImageAssetId", "Expected a UUID.")
    for (key in listOf("minWidthDp", "minHeightDp")) {
      if (presentation.has(key)) {
        val value = presentation.opt(key) as? Number
        if (value == null || value.toDouble() % 1.0 != 0.0 || value.toInt() !in 40..600) {
          issue(key, "Expected an integer from 40 to 600.")
        }
      }
    }
  }

  private fun validateDataSources(
    dataSources: JSONArray,
    schemaVersion: Int,
    errors: MutableList<Issue>,
  ) {
    if (dataSources.length() > MAX_DATA_SOURCES) {
      errors += Issue("DATA_SOURCE_LIMIT_EXCEEDED", "$.spec.dataSources", "At most $MAX_DATA_SOURCES data sources are allowed.")
    }
    val ids = mutableSetOf<String>()
    for (index in 0 until dataSources.length()) {
      val source = dataSources.optJSONObject(index)
      val path = "$.spec.dataSources[$index]"
      if (source == null) {
        errors += Issue("INVALID_DATA_SOURCE", path, "Expected a data source object.")
        continue
      }
      val id = source.optString("id")
      if (!Regex("^[a-z][a-z0-9_]{0,23}$").matches(id) || !ids.add(id)) {
        errors += Issue("INVALID_DATA_SOURCE_ID", "$path.id", "Expected a unique source id.")
      }
      when (source.optString("connector")) {
        "github" -> {
          if (source.optString("query") !in setOf("assigned_issues", "open_pull_requests", "review_requests", "contribution_streak")) {
            errors += Issue("INVALID_DATA_SOURCE_QUERY", "$path.query", "Unsupported GitHub query.")
          }
          val user = source.opt("user")
          if (schemaVersion >= 10 && (user !is String || !Regex("^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$").matches(user))) {
            errors += Issue("INVALID_DATA_SOURCE_USER", "$path.user", "A valid GitHub username is required from schema v10.")
          } else if (user != null && user !is String) {
            errors += Issue("INVALID_DATA_SOURCE_USER", "$path.user", "Expected a GitHub username string.")
          }
        }
        "website" -> {
          if (source.optString("query") != "page") errors += Issue("INVALID_DATA_SOURCE_QUERY", "$path.query", "Website query must be page.")
          if (!isHttpUrl(source.opt("url"))) errors += Issue("INVALID_DATA_SOURCE_URL", "$path.url", "Expected a public HTTPS URL without credentials or a custom port.")
        }
        "news" -> {
          if (source.optString("query") != "latest_items") errors += Issue("INVALID_DATA_SOURCE_QUERY", "$path.query", "News query must be latest_items.")
          if (!isHttpUrl(source.opt("url"))) errors += Issue("INVALID_DATA_SOURCE_URL", "$path.url", "Expected a public HTTPS URL without credentials or a custom port.")
        }
        else -> errors += Issue("INVALID_DATA_SOURCE_CONNECTOR", "$path.connector", "Unsupported connector.")
      }
    }
  }

  private fun isHexColor(value: Any?): Boolean =
    value is String && Regex("^#[0-9a-fA-F]{6}$").matches(value)

  /**
   * Public web data sources must match the backend contract: HTTPS only, no
   * credentials or custom ports, and no loopback/private/link-local destinations.
   * The validator intentionally does not perform DNS lookups.
   */
  private fun isHttpUrl(value: Any?): Boolean {
    if (value !is String || value.length > 2048) return false
    return runCatching {
      val uri = java.net.URI(value)
      if (!uri.scheme.equals("https", ignoreCase = true)) return@runCatching false
      if (uri.userInfo != null || uri.port !in setOf(-1, 443)) return@runCatching false
      val rawAuthority = uri.rawAuthority ?: return@runCatching false
      if (rawAuthority.contains("@")) return@runCatching false

      val rawHost = uri.host ?: return@runCatching false
      val host = rawHost.trim('[', ']').lowercase().removeSuffix(".")
      if (host.isBlank()) return@runCatching false
      if (host == "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) {
        return@runCatching false
      }
      !isPrivateAddress(host)
    }.getOrDefault(false)
  }

  private fun isPrivateAddress(host: String): Boolean {
    val ipv4Parts = host.split(".")
    if (ipv4Parts.size == 4 && ipv4Parts.all { it.isNotEmpty() && it.all(Char::isDigit) }) {
      // Reject leading-zero octets: WHATWG URL parsers can interpret them as octal.
      if (ipv4Parts.any { it.length > 1 && it.startsWith('0') }) return true
      val octets = ipv4Parts.mapNotNull { it.toIntOrNull() }
      if (octets.size != 4 || octets.any { it !in 0..255 }) return true
      val first = octets[0]
      val second = octets[1]
      return first == 0 || first == 10 || first == 127 || first >= 224 ||
        (first == 169 && second == 254) ||
        (first == 172 && second in 16..31) ||
        (first == 192 && second == 0) ||
        (first == 192 && second == 168)
    }

    // Reject ambiguous numeric host spellings instead of allowing URL parsers to
    // reinterpret forms such as 127.1, 0x7f.1, or integer-encoded IPv4 addresses.
    val numericHost = Regex("""(?i)^(?:0x[0-9a-f]+|[0-9]+)(?:\\.(?:0x[0-9a-f]+|[0-9]+)){0,3}$""")
    if (numericHost.matches(host)) return true

    if (host.contains(':')) {
      // A colon guarantees an IPv6 literal, so this parse cannot trigger DNS.
      val bytes = runCatching { java.net.InetAddress.getByName(host).address }.getOrNull()
        ?: return true
      if (bytes.size == 4) {
        // Some runtimes normalize IPv4-mapped IPv6 literals to Inet4Address.
        return isPrivateAddress(bytes.joinToString(".") { (it.toInt() and 0xff).toString() })
      }
      if (bytes.size != 16) return true

      val allZero = bytes.all { it.toInt() == 0 }
      val loopback = bytes.take(15).all { it.toInt() == 0 } && bytes[15].toInt() == 1
      val first = bytes[0].toInt() and 0xff
      val second = bytes[1].toInt() and 0xff
      val uniqueLocal = (first and 0xfe) == 0xfc
      val linkLocal = first == 0xfe && (second and 0xc0) == 0x80
      val multicast = first == 0xff
      val ipv4Mapped = bytes.take(10).all { it.toInt() == 0 } &&
        bytes[10].toInt() == 0 && (bytes[11].toInt() and 0xff) == 0xff
      if (ipv4Mapped) {
        return isPrivateAddress(bytes.drop(12).joinToString(".") { (it.toInt() and 0xff).toString() })
      }
      return allZero || loopback || uniqueLocal || linkLocal || multicast
    }
    return false
  }

  private data class ParsedBinding(
    val sourceId: String,
    val itemIndex: Int? = null,
    val field: String? = null,
  )

  private val bindingPattern = Regex(
    """^([a-z][a-z0-9_]{0,23})\.(?:count|items\[(\d{1,2})\]\.(title|url|repo|number|author|updatedAt|imageUrl|summary|publishedAt|sourceName))$"""
  )
  private val placeholderPattern = Regex("""\{\{\s*([^{}]*?)\s*\}\}""")
  private val assetBindingPattern = Regex(
    """^asset_[0-9a-f-]{36}$""",
    RegexOption.IGNORE_CASE,
  )

  /**
   * Validates the data-flow graph as well as JSON structure. A structurally valid
   * binding can still point at a missing source, the wrong field, or an unused source.
   */
  private fun validateSemantics(
    root: JSONObject,
    dataSources: JSONArray,
    errors: MutableList<Issue>,
  ) {
    val sources = linkedMapOf<String, JSONObject>()
    for (index in 0 until dataSources.length()) {
      val source = dataSources.optJSONObject(index) ?: continue
      val id = source.optString("id")
      if (id.isNotBlank() && !sources.containsKey(id)) sources[id] = source
    }
    val usedSources = mutableSetOf<String>()

    fun issue(code: String, path: String, message: String) {
      errors += Issue(code, path, message)
    }

    fun parseBinding(raw: String, path: String): ParsedBinding? {
      val match = bindingPattern.matchEntire(raw.trim())
      if (match == null) {
        issue("INVALID_BINDING", path, "Expected <source>.count or <source>.items[i].<supported field>.")
        return null
      }
      val sourceId = match.groupValues[1]
      val source = sources[sourceId]
      if (source == null) {
        issue("UNDECLARED_DATA_SOURCE", path, "Binding uses undeclared data source $sourceId.")
      } else {
        usedSources += sourceId
      }
      val index = match.groupValues[2].takeIf(String::isNotEmpty)?.toIntOrNull()
      val field = match.groupValues[3].takeIf(String::isNotEmpty)
      if (index != null && index > MAX_ITEM_INDEX) {
        issue("BINDING_INDEX_OUT_OF_RANGE", path, "Item index must be between 0 and $MAX_ITEM_INDEX.")
      }
      return ParsedBinding(sourceId, index, field)
    }

    fun checkBinding(
      raw: String,
      path: String,
      urlOnly: Boolean = false,
      imageOnly: Boolean = false,
      numericOnly: Boolean = false,
    ): ParsedBinding? {
      val binding = parseBinding(raw, path) ?: return null
      if (urlOnly && (binding.itemIndex == null || binding.field != "url")) {
        issue("INVALID_URL_BINDING", path, "URL actions must bind to <source>.items[i].url.")
      }
      if (numericOnly && binding.itemIndex != null && binding.field != "number") {
        issue("INVALID_NUMERIC_BINDING", path, "Numeric values must bind to <source>.count or <source>.items[i].number.")
      }
      if (imageOnly) {
        if (binding.itemIndex == null || binding.field != "imageUrl") {
          issue("INVALID_IMAGE_BINDING", path, "Images must bind to <source>.items[i].imageUrl.")
        } else {
          val source = sources[binding.sourceId]
          if (source != null && source.optString("connector") !in setOf("website", "news")) {
            issue("INVALID_IMAGE_SOURCE", path, "Images are only supported by website and news data sources.")
          }
        }
      }
      return binding
    }

    fun checkTemplate(raw: String, path: String) {
      placeholderPattern.findAll(raw).forEach { match ->
        checkBinding(match.groupValues[1].trim(), path)
      }
    }

    fun visit(node: JSONObject, path: String, depth: Int) {
      when (node.optString("type")) {
        "column", "row" -> {
          val children = node.optJSONArray("children") ?: return
          for (index in 0 until children.length()) {
            val child = children.optJSONObject(index) ?: continue
            visit(child, "$path.children[$index]", depth + 1)
          }
        }
        "text" -> checkTemplate(node.optString("text"), "$path.text")
        "image" -> {
          val source = node.optString("source")
          if (!assetBindingPattern.matches(source)) checkBinding(source, "$path.source", imageOnly = true)
        }
        "link" -> checkBinding(node.optString("urlBinding"), "$path.urlBinding", urlOnly = true)
        "metric" -> checkBinding(node.optString("valueBinding"), "$path.valueBinding")
        "progress" -> checkBinding(node.optString("valueBinding"), "$path.valueBinding", numericOnly = true)
        "list" -> {
          val sourceId = node.optString("source")
          if (sources.containsKey(sourceId)) usedSources += sourceId
          else issue("UNDECLARED_DATA_SOURCE", "$path.source", "List uses undeclared data source $sourceId.")
        }
        "streak_chart" -> {
          val sourceId = node.optString("source")
          val source = sources[sourceId]
          if (source == null) {
            issue("UNDECLARED_DATA_SOURCE", "$path.source", "Streak chart uses undeclared data source $sourceId.")
          } else {
            usedSources += sourceId
            if (source.optString("connector") != "github" || source.optString("query") != "contribution_streak") {
              issue("INVALID_STREAK_SOURCE", "$path.source", "streak_chart requires a GitHub contribution_streak data source.")
            }
          }
          if (depth > 2) issue("STREAK_DEPTH_EXCEEDED", path, "streak_chart must not be nested deeper than 2 levels.")
        }
        "slider" -> {
          val binding = parseBinding(node.optString("valueBinding"), "$path.valueBinding")
          if (binding != null && binding.itemIndex != null && binding.field !in setOf("number", "count")) {
            issue("INVALID_SLIDER_BINDING", "$path.valueBinding", "Slider values must use a numeric data field.")
          }
        }
        "button" -> {
          checkTemplate(node.optString("label"), "$path.label")
          val action = node.optJSONObject("action")
          if (action?.optString("type") == "open_url") {
            checkBinding(action.optString("urlBinding"), "$path.action.urlBinding", urlOnly = true)
          }
        }
        "badge" -> checkTemplate(node.optString("label"), "$path.label")
      }
    }

    visit(root, "$.spec.root", 1)
    sources.keys.filterNot(usedSources::contains).forEach { id ->
      issue("UNUSED_DATA_SOURCE", "$.spec.dataSources", "Data source $id is never used.")
    }
  }

  private const val MAX_ITEM_INDEX = 19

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
      errors += Issue("UNKNOWN_COMPONENT", "$path.type", "Unsupported component '$type'.")
      return
    }
    if (schemaVersion < 12 && type in setOf("shape", "badge")) {
      errors += Issue("COMPONENT_VERSION_MISMATCH", "$path.type", "The $type component requires WidgetSpec v12.")
    }
    if (schemaVersion == 1 && type == "clock") errors += Issue("COMPONENT_VERSION_MISMATCH", "$path.type", "Clock components require WidgetSpec v2.")
    if (schemaVersion < 5 && type == "streak_chart") errors += Issue("COMPONENT_VERSION_MISMATCH", "$path.type", "streak_chart requires WidgetSpec v5.")
    if (schemaVersion < 7 && node.has("imagePrompt")) errors += Issue("PROPERTY_VERSION_MISMATCH", "$path.imagePrompt", "imagePrompt requires WidgetSpec v7.")
    if (schemaVersion < 8 && node.optJSONObject("action")?.optString("type") == "lock_screen") errors += Issue("ACTION_VERSION_MISMATCH", "$path.action", "lock_screen requires WidgetSpec v8.")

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
    fun requiredString(key: String, maxLength: Int = 80) {
      val value = node.opt(key)
      if (value !is String || value.isBlank() || value.length > maxLength) {
        errors += Issue("INVALID_PROPERTY", "$path.$key", "Expected a non-empty string of at most $maxLength characters.")
      }
    }

    fun requiredNumber(
      key: String,
      minimum: Double? = null,
      maximum: Double? = null,
      integer: Boolean = true,
    ) {
      val value = node.opt(key) as? Number
      val numeric = value?.toDouble()
      if (numeric == null || !numeric.isFinite() ||
        (minimum != null && numeric < minimum) ||
        (maximum != null && numeric > maximum) ||
        (integer && numeric % 1.0 != 0.0)
      ) {
        errors += Issue("INVALID_PROPERTY", "$path.$key", "Expected a valid${if (integer) " integer" else ""} numeric value.")
      }
    }

    fun optionalEnum(key: String, values: Set<String>) {
      if (!node.has(key)) return
      val value = node.opt(key) as? String
      if (value == null || value !in values) errors += Issue("INVALID_PROPERTY", "$path.$key", "Expected one of ${values.joinToString()}.")
    }

    when (type) {
      "column", "row" -> {
        if (node.has("gap")) requiredNumber("gap", 0.0, 64.0)
        if (node.has("radiusDp")) requiredNumber("radiusDp", 0.0, 24.0)
        if (node.has("paddingDp")) requiredNumber("paddingDp", 0.0, 24.0)
        if (node.has("surface") && node.opt("surface") !is Boolean) errors += Issue("INVALID_PROPERTY", "$path.surface", "Expected a boolean.")
        optionalEnum("gapRole", setOf("none", "extraSmall", "small", "medium", "large", "extraLarge", "extraExtraLarge"))
        optionalEnum("shapeRole", setOf("extraSmall", "small", "medium", "large", "extraLarge", "full"))
        optionalEnum("paddingRole", setOf("none", "extraSmall", "small", "medium", "large", "extraLarge", "extraExtraLarge"))
      }
      "divider" -> Unit
      "text" -> {
        requiredString("text", 120)
        optionalEnum("style", setOf("title", "body", "caption"))
        optionalEnum("weight", setOf("normal", "medium", "bold"))
        optionalEnum("colorToken", setOf("text", "muted", "accent"))
        if (node.has("fontSizeDp")) requiredNumber("fontSizeDp", 10.0, 32.0)
      }
      "image" -> {
        requiredString("source")
        optionalEnum("fit", setOf("cover", "contain"))
        if (node.has("widthDp")) requiredNumber("widthDp", 24.0, 240.0)
        if (node.has("heightDp")) requiredNumber("heightDp", 24.0, 240.0)
        if (node.has("radiusDp")) requiredNumber("radiusDp", 0.0, 24.0)
        if (node.has("alt")) requiredString("alt", 120)
        if (node.has("imagePrompt") && node.optString("imagePrompt").length > 600) {
          errors += Issue("INVALID_PROPERTY", "$path.imagePrompt", "imagePrompt must be at most 600 characters.")
        }
      }
      "link" -> { requiredString("label", 40); requiredString("urlBinding") }
      "clock" -> {
        optionalEnum("format", setOf("12_hour", "24_hour"))
        if (!node.has("format")) errors += Issue("INVALID_PROPERTY", "$path.format", "format is required.")
      }
      "metric" -> { requiredString("label", 40); requiredString("valueBinding") }
      "progress" -> {
        requiredNumber("maxValue", 1.0, 1_000_000.0)
        requiredString("valueBinding")
        if (node.has("label") && node.optString("label").length > 40) errors += Issue("INVALID_PROPERTY", "$path.label", "label must be at most 40 characters.")
        if (node.has("widthDp")) requiredNumber("widthDp", 50.0, 240.0)
        if (node.has("heightDp")) requiredNumber("heightDp", 3.0, 16.0)
      }
      "device_info" -> {
        optionalEnum("metric", setOf("battery_level", "battery_status", "battery_health", "bluetooth_status", "wifi_status", "network_type", "storage_free", "storage_used_percent", "power_saver", "device_model", "android_version"))
        if (!node.has("metric")) errors += Issue("INVALID_PROPERTY", "$path.metric", "metric is required.")
        optionalEnum("display", setOf("text", "metric", "progress"))
      }
      "list" -> { requiredString("source", 24); requiredNumber("maxItems", 1.0, 5.0) }
      "streak_chart" -> requiredString("source", 24)
      "spacer" -> requiredNumber("sizeDp", 1.0, 64.0)
      "button" -> {
        requiredString("label", 40)
        val action = node.optJSONObject("action")
        val actionType = action?.optString("type")
        if (action == null || actionType == null || actionType !in WidgetContract.ACTION_TYPES) {
          errors += Issue("INVALID_ACTION", "$path.action", "Expected a supported widget action.")
        } else when (actionType) {
          "open_url" -> if (action.opt("urlBinding") !is String || action.optString("urlBinding").isBlank()) {
            errors += Issue("INVALID_ACTION", "$path.action.urlBinding", "open_url requires a URL data binding.")
          }
          "open_app" -> if (action.optString("screen") != "widget_details") {
            errors += Issue("INVALID_ACTION", "$path.action.screen", "open_app requires screen=widget_details.")
          }
        }
      }
      "toggle" -> {
        requiredString("label", 40)
        requiredString("valueBinding")
        if (node.opt("isOn") !is Boolean) errors += Issue("INVALID_PROPERTY", "$path.isOn", "Expected a boolean.")
      }
      "slider" -> {
        requiredString("label", 40)
        requiredString("valueBinding")
        requiredNumber("minValue", 0.0)
        requiredNumber("maxValue", maximum = 1_000_000.0)
        val min = (node.opt("minValue") as? Number)?.toDouble()
        val max = (node.opt("maxValue") as? Number)?.toDouble()
        if (min != null && max != null && max <= min) {
          errors += Issue("INVALID_RANGE", "$path.maxValue", "maxValue must be greater than minValue.")
        }
      }
      "chip" -> {
        requiredString("label", 40)
        requiredString("valueBinding")
        if (node.opt("isSelected") !is Boolean) errors += Issue("INVALID_PROPERTY", "$path.isSelected", "Expected a boolean.")
      }
      "shape" -> {
        optionalEnum("shape", setOf("circle", "square", "rounded_rectangle", "pill", "line"))
        if (!node.has("shape")) errors += Issue("INVALID_PROPERTY", "$path.shape", "shape is required.")
        requiredNumber("widthDp", 1.0, 240.0)
        requiredNumber("heightDp", 1.0, 240.0)
        optionalEnum("colorToken", setOf("background", "surface", "text", "muted", "accent", "border"))
      }
      "badge" -> {
        requiredString("label", 40)
        optionalEnum("tone", setOf("neutral", "info", "success", "warning", "danger"))
        if (!node.has("tone")) errors += Issue("INVALID_PROPERTY", "$path.tone", "tone is required.")
      }
    }
  }
}
