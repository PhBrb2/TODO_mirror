package dev.phbrb.todo.assistant

import android.content.Context
import android.util.Log
import android.webkit.JavascriptInterface
import android.webkit.WebView
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.NonCancellable
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import org.json.JSONObject
import kotlin.coroutines.resume

/**
 * Runs the assistant functions of docs/game-assistant.js, always in the one place
 * that owns the state at that moment:
 *
 * - App open: in the web app's page, which saves and renders as for a tap.
 * - App closed: in Rhino on the mirrored state. The result is stored in the mirror
 *   and marked as [MirrorKeys.CHANGED_BY_ASSISTANT]; the page takes it over
 *   ([AssistantHandover]) before it loads its own state.
 */
object AssistantRunner {
    private const val TAG = "AssistantRunner"
    private const val PAGE_TIMEOUT_MS = 10_000L
    private const val PAGE_RETRY_MS = 200L
    private val READ_ONLY = setOf("listOpenTasks", "listCompletedTasks", "getTaskDetails", "suggestTasks")

    /** Held while Rhino works on the mirror, so the page can not start in between. */
    private val mutex = Mutex()

    /** The page that owns the state, or null while the app is closed. */
    @Volatile
    private var page: WebView? = null

    class UnavailableException(message: String) : Exception(message)

    /** @return the function's result: plain data, or `{error, message}` */
    suspend fun run(context: Context, name: String, args: JSONObject): JSONObject {
        val webView = mutex.withLock {
            // Read inside the lock: a starting page takes over under the same lock.
            page ?: return withContext(Dispatchers.Default) { runInMirror(context, name, args) }
        }
        return runInPage(webView, name, args)
    }

    /** Makes [webView] the owner. @return the state an assistant changed, or null */
    suspend fun takeOver(webView: WebView): String? = mutex.withLock {
        page = webView
        val prefs = webView.context.mirrorDataStore.data.first()
        if (prefs[MirrorKeys.CHANGED_BY_ASSISTANT] == true) prefs[MirrorKeys.STATE_JSON] else null
    }

    fun release(webView: WebView) {
        // A new activity may have taken over already.
        if (page === webView) page = null
    }

    private suspend fun runInPage(webView: WebView, name: String, args: JSONObject): JSONObject {
        val script = "window.todoAssistant ? window.todoAssistant.run(${JSONObject.quote(name)}, $args) : null"
        val raw = withTimeoutOrNull(PAGE_TIMEOUT_MS) {
            var value = evaluate(webView, script)
            // The page is still loading; nothing has run yet.
            while (value == "null") {
                delay(PAGE_RETRY_MS)
                value = evaluate(webView, script)
            }
            value
        } ?: throw UnavailableException("The TODO app did not answer. Check the open tasks before trying again.")
        return JSONObject(raw)
    }

    private suspend fun evaluate(webView: WebView, script: String): String = withContext(Dispatchers.Main) {
        suspendCancellableCoroutine { cont ->
            webView.evaluateJavascript(script) { value -> cont.resume(value ?: "null") }
        }
    }

    private suspend fun runInMirror(context: Context, name: String, args: JSONObject): JSONObject {
        val stateJson = context.mirrorDataStore.data.first()[MirrorKeys.STATE_JSON]
            ?: throw UnavailableException("The TODO app has no tasks yet. The user has to open it once.")
        val output = WidgetRanker.runAssistantFunction(context, stateJson, name, args.toString())
            ?.let { JSONObject(it) }
            ?: throw UnavailableException("The tasks could not be read. The user has to open the TODO app once.")
        val result = output.getJSONObject("result")
        if (name !in READ_ONLY && !result.has("error")) {
            // Stored or not at all, even if the assistant cancels the call now.
            withContext(NonCancellable) { store(context, output) }
        }
        return result
    }

    private suspend fun store(context: Context, output: JSONObject) {
        val stateJson = output.getString("state")
        context.mirrorDataStore.updateData { prefs ->
            prefs.toMutablePreferences().apply {
                this[MirrorKeys.STATE_JSON] = stateJson
                this[MirrorKeys.CHANGED_BY_ASSISTANT] = true
                this[MirrorKeys.NOTIFICATIONS_JSON] = DeadlineNotifier.merge(
                    prefs[MirrorKeys.NOTIFICATIONS_JSON],
                    output.getJSONArray("upcoming").toString(),
                    System.currentTimeMillis(),
                )
            }
        }
        // The change is saved; a problem with the widget or alarms must not report it as failed.
        try {
            DeadlineNotifier.scheduleNext(context)
            DeadlineNotifier.dismissFinished(context, stateJson)
            TodoWidgetProvider.refresh(context)
        } catch (e: Exception) {
            Log.e(TAG, "updating widget and notifications failed", e)
        }
    }
}

/** `window.TodoAssistantNative` in the page. Synchronous, so the page can call it before it loads its state. */
class AssistantHandover(private val webView: WebView) {
    @JavascriptInterface
    fun takeOver(): String? = runBlocking { AssistantRunner.takeOver(webView) }
}
