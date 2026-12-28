package dev.phbrb.todo.assistant

import android.content.Context
import android.util.Log
import org.mozilla.javascript.Context as RhinoContext
import org.mozilla.javascript.ScriptableObject

/**
 * Runs the bundled game logic (assets/game-bundle.js, generated from docs/game-*.js
 * by scripts/build-game-bundle.mjs) in Rhino, so the widget can recompute the
 * current highlight ranking natively while the app is closed, and so a firing
 * deadline notification can be checked against the current state and an AI
 * assistant can work with the tasks.
 */
object WidgetRanker {
    private const val TAG = "WidgetRanker"

    // Host shims for the only browser globals the game modules touch:
    // localStorage (state store) and window.dispatchEvent/CustomEvent (no-ops).
    private const val SHIM = """
        var window = this;
        window.dispatchEvent = function () {};
        function CustomEvent() {}
        var localStorage = {
            _m: {},
            getItem: function (k) { return Object.prototype.hasOwnProperty.call(this._m, k) ? this._m[k] : null; },
            setItem: function (k, v) { this._m[k] = String(v); },
            removeItem: function (k) { delete this._m[k]; }
        };
        localStorage.setItem("todo-mwe-state", MIRROR_JSON);
    """

    private const val COMPUTE = """
        (function () {
            var saved = GameBundle.loadState();
            if (saved) Object.assign(GameBundle.state, saved);
            return JSON.stringify(GameBundle.sortHighlights(GameBundle.highlightTasks(), Date.now()).slice(0, GameBundle.HIGHLIGHT_COUNT).map(function (t) {
                return { title: t.title, difficulty: t.difficulty === undefined ? null : t.difficulty, fun: t.fun === true, importance: t.importance === undefined ? null : t.importance, impColor: GameBundle.importanceColor(t.importance === undefined || t.importance === null ? 3 : t.importance) };
            }));
        })()
    """

    private const val CHECK_NOTIFICATIONS = """
        (function () {
            var saved = GameBundle.loadState();
            if (saved) Object.assign(GameBundle.state, saved);
            return JSON.stringify(GameBundle.checkNotifications(JSON.parse(DUE_JSON), NOW_MS));
        })()
    """

    private const val RUN_ASSISTANT_FUNCTION = """
        (function () {
            var saved = GameBundle.loadState();
            if (!saved) return null;
            Object.assign(GameBundle.state, saved);
            var result = GameBundle.runAssistantFunction(FUNCTION_NAME, JSON.parse(ARGS_JSON));
            return JSON.stringify({ result: result, state: GameBundle.exportState(), upcoming: GameBundle.upcomingNotifications() });
        })()
    """

    /** @return widget payload JSON array string, or null on failure */
    fun computeWidgetJson(context: Context, stateJson: String): String? =
        evaluate(context, stateJson, COMPUTE)

    /**
     * Runs checkNotifications() (docs/game-notifications.js) on the mirrored state.
     * @return `{show, upcoming}` JSON string, or null on failure
     */
    fun checkNotifications(context: Context, stateJson: String, dueJson: String, now: Long): String? =
        evaluate(context, stateJson, CHECK_NOTIFICATIONS, mapOf("DUE_JSON" to dueJson, "NOW_MS" to now.toDouble()))

    /**
     * Runs an assistant function (docs/game-assistant.js) on the mirrored state.
     * @return `{result, state, upcoming}` JSON string, or null on failure
     */
    fun runAssistantFunction(context: Context, stateJson: String, name: String, argsJson: String): String? =
        evaluate(context, stateJson, RUN_ASSISTANT_FUNCTION, mapOf("FUNCTION_NAME" to name, "ARGS_JSON" to argsJson))

    private fun evaluate(
        context: Context,
        stateJson: String,
        script: String,
        inputs: Map<String, Any> = emptyMap(),
    ): String? {
        val bundle = try {
            context.assets.open("game-bundle.js").readBytes().toString(Charsets.UTF_8)
        } catch (e: Exception) {
            Log.e(TAG, "game-bundle.js missing from assets", e)
            return null
        }
        val cx = RhinoContext.enter()
        return try {
            // Interpreted mode: Android can not load the JVM bytecode Rhino generates by default.
            cx.optimizationLevel = -1
            cx.languageVersion = RhinoContext.VERSION_ES6
            val scope = cx.initStandardObjects()
            ScriptableObject.putProperty(scope, "MIRROR_JSON", stateJson)
            inputs.forEach { (name, value) -> ScriptableObject.putProperty(scope, name, value) }
            cx.evaluateString(scope, SHIM, "shim.js", 1, null)
            cx.evaluateString(scope, bundle, "game-bundle.js", 1, null)
            cx.evaluateString(scope, script, "compute.js", 1, null)?.let { RhinoContext.toString(it) }
        } catch (e: Exception) {
            Log.e(TAG, "evaluating the game bundle failed", e)
            null
        } finally {
            RhinoContext.exit()
        }
    }
}
