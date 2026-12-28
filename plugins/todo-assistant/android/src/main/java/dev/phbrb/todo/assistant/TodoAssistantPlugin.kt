package dev.phbrb.todo.assistant

import android.content.ContentValues
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.util.Log
import androidx.annotation.RequiresApi
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File

@CapacitorPlugin(name = "TodoAssistant")
class TodoAssistantPlugin : Plugin() {
    // One at a time: mirrored states must be stored in the order they were saved.
    private val scope = CoroutineScope(Dispatchers.IO.limitedParallelism(1) + SupervisorJob())

    override fun load() {
        // Plugins are loaded before the page, so the page sees this from the start.
        bridge?.webView?.let { it.addJavascriptInterface(AssistantHandover(it), "TodoAssistantNative") }
        // Schedule the background widget recompute (also re-enqueued on boot).
        bridge?.context?.let { WidgetRecomputeWorker.enqueue(it) }
    }

    override fun handleOnDestroy() {
        bridge?.webView?.let { AssistantRunner.release(it) }
    }

    /**
     * Writes a backup JSON to the public Downloads folder (MediaStore on API 29+,
     * app-external Downloads dir on older). The plain `<a download>` flow does
     * nothing in a WebView without a download listener, which is why the file
     * was not found before.
     */
    @PluginMethod
    fun exportBackup(call: PluginCall) {
        val ctx = bridge?.context
        if (ctx == null) {
            call.reject("no context")
            return
        }
        val json = call.getString("json")
        if (json == null) {
            call.reject("no json")
            return
        }
        val filename = call.getString("filename") ?: "todo-backup.json"
        val path = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            writeViaMediaStore(ctx, filename, json)
        } else {
            writeViaExternalFilesDir(ctx, filename, json)
        }
        if (path != null) call.resolve(JSObject().put("path", path)) else call.reject("write failed")
    }

    @RequiresApi(Build.VERSION_CODES.Q)
    private fun writeViaMediaStore(ctx: android.content.Context, filename: String, json: String): String? {
        val values = ContentValues().apply {
            put(MediaStore.Downloads.DISPLAY_NAME, filename)
            put(MediaStore.Downloads.MIME_TYPE, "application/json")
            put(MediaStore.Downloads.IS_PENDING, 1)
        }
        val uri = ctx.contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values) ?: return null
        ctx.contentResolver.openOutputStream(uri)?.use { it.write(json.toByteArray()) } ?: return null
        values.clear()
        values.put(MediaStore.Downloads.IS_PENDING, 0)
        ctx.contentResolver.update(uri, values, null, null)
        return "Download/$filename"
    }

    private fun writeViaExternalFilesDir(ctx: android.content.Context, filename: String, json: String): String? {
        val dir = ctx.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS) ?: return null
        val f = File(dir, filename)
        f.writeText(json)
        return f.absolutePath
    }

    @PluginMethod
    fun openNotificationSettings(call: PluginCall) {
        try {
            val ctx = bridge?.context ?: return call.reject("no context")
            val intent = android.content.Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS).apply {
                putExtra(android.provider.Settings.EXTRA_APP_PACKAGE, ctx.packageName)
                addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            ctx.startActivity(intent)
            call.resolve()
        } catch (e: Exception) {
            call.reject("failed to open notification settings", e)
        }
    }

    /**
     * One-way mirror of the web app's localStorage state into DataStore, read by
     * the native components. Also refreshes the home-screen widget.
     */
    @PluginMethod
    fun mirrorState(call: PluginCall) {
        val ctx = bridge?.context
        if (ctx == null) {
            call.reject("no context")
            return
        }
        val stateJson = call.getString("state") ?: "{}"
        val widgetJson = call.getString("widget") ?: "[]"
        val notificationsJson = call.getString("notifications")
        scope.launch {
            ctx.mirrorDataStore.updateData { prefs ->
                prefs.toMutablePreferences().apply {
                    this[MirrorKeys.STATE_JSON] = stateJson
                    this[MirrorKeys.CHANGED_BY_ASSISTANT] = false
                    this[MirrorKeys.WIDGET_JSON] = widgetJson
                    this[MirrorKeys.NOTIFICATIONS_JSON] = DeadlineNotifier.merge(
                        prefs[MirrorKeys.NOTIFICATIONS_JSON], notificationsJson, System.currentTimeMillis()
                    )
                }
            }
            try {
                DeadlineNotifier.scheduleNext(ctx)
                DeadlineNotifier.dismissFinished(ctx, stateJson)
            } catch (e: Exception) {
                Log.e("TodoAssistantPlugin", "scheduling deadline notifications failed", e)
            }
            TodoWidgetProvider.cachedWidgetJson = widgetJson
            withContext(Dispatchers.Main) {
                TodoWidgetProvider.updateAll(ctx)
                call.resolve()
            }
        }
    }
}
