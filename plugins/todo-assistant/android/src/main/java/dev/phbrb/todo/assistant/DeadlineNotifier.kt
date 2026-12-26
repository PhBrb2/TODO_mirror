package dev.phbrb.todo.assistant

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import android.text.format.DateUtils
import android.util.Log
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import org.json.JSONArray
import org.json.JSONException
import org.json.JSONObject

/**
 * Notifications before a task's deadline.
 *
 * The web app sends the next notification of every task with each state save
 * ([MirrorKeys.NOTIFICATIONS_JSON]). One alarm is set for the earliest of them.
 * When it fires, [check] asks the bundled game logic whether the notification is
 * still relevant for the mirrored state (task open, same deadline, not ignored,
 * ...) and drops it silently otherwise. The same call returns the next
 * notifications, so repeating tasks keep notifying while the app is closed.
 */
object DeadlineNotifier {
    private const val TAG = "DeadlineNotifier"
    private const val CHANNEL_ID = "deadlines"

    /** Separates these notifications from other ids (e.g. the daily reminder). */
    private const val NOTIFICATION_TAG = "deadline"
    private const val ALARM_REQUEST_CODE = 7201

    private val mutex = Mutex()

    /**
     * Replaces the scheduled notifications with [upcoming], but keeps those in
     * [scheduled] whose time has come and whose alarm was not handled yet
     * (Android may deliver it late): [check] decides about them.
     */
    fun merge(scheduled: String?, upcoming: String?, now: Long): String {
        val merged = JSONArray()
        parse(scheduled).filter { it.getLong("fireAt") <= now }.forEach { merged.put(it) }
        parse(upcoming).forEach { merged.put(it) }
        return merged.toString()
    }

    /** Sets the alarm for the earliest scheduled notification, or clears it. */
    suspend fun scheduleNext(context: Context) = mutex.withLock { setAlarm(context) }

    /** Shows the due notifications that are still relevant and schedules the next ones. */
    suspend fun check(context: Context) = mutex.withLock {
        val now = System.currentTimeMillis()
        val prefs = context.mirrorDataStore.data.first()
        val stateJson = prefs[MirrorKeys.STATE_JSON]
        val due = parse(prefs[MirrorKeys.NOTIFICATIONS_JSON]).filter { it.getLong("fireAt") <= now }
        if (stateJson != null && due.isNotEmpty()) {
            val result = WidgetRanker.checkNotifications(context, stateJson, JSONArray(due).toString(), now)
                ?.let { JSONObject(it) }
            // If the check itself fails, showing beats losing a notification: the
            // schedule is replaced on every state save, so it is rarely outdated.
            val show = if (result != null) parse(result.getJSONArray("show").toString()) else due
            show.forEach { show(context, it) }

            val handled = due.map { key(it) }.toSet()
            context.mirrorDataStore.updateData { current ->
                val remaining = parse(current[MirrorKeys.NOTIFICATIONS_JSON]).filter { key(it) !in handled }
                // The app may have saved a newer state meanwhile; its schedule wins.
                val next = if (result != null && current[MirrorKeys.STATE_JSON] == stateJson) {
                    merge(JSONArray(remaining).toString(), result.getJSONArray("upcoming").toString(), now)
                } else {
                    JSONArray(remaining).toString()
                }
                current.toMutablePreferences().apply { this[MirrorKeys.NOTIFICATIONS_JSON] = next }
            }
        }
        setAlarm(context)
    }

    /** Removes notifications on display whose task was completed or deleted. */
    fun dismissFinished(context: Context, stateJson: String) {
        val manager = context.getSystemService(NotificationManager::class.java)
        val shown = manager.activeNotifications.filter { it.tag == NOTIFICATION_TAG }
        if (shown.isEmpty()) return
        val tasks = JSONObject(stateJson).optJSONObject("state")?.optJSONArray("tasks") ?: JSONArray()
        val open = (0 until tasks.length()).map { tasks.getJSONObject(it) }
            .filter { !it.optBoolean("done") }
            .map { it.optInt("id") }
            .toSet()
        shown.filter { it.id !in open }.forEach { manager.cancel(NOTIFICATION_TAG, it.id) }
    }

    private suspend fun setAlarm(context: Context) {
        val alarms = context.getSystemService(AlarmManager::class.java)
        val alarm = PendingIntent.getBroadcast(
            context,
            ALARM_REQUEST_CODE,
            Intent(context, DeadlineAlarmReceiver::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        val scheduled = parse(context.mirrorDataStore.data.first()[MirrorKeys.NOTIFICATIONS_JSON])
        val fireAt = scheduled.minOfOrNull { it.getLong("fireAt") }
        if (fireAt == null) {
            alarms.cancel(alarm)
        } else if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarms.canScheduleExactAlarms()) {
            alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, fireAt, alarm)
        } else {
            alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, fireAt, alarm)
        }
    }

    private fun show(context: Context, notification: JSONObject) {
        val manager = context.getSystemService(NotificationManager::class.java)
        manager.createNotificationChannel(
            NotificationChannel(CHANNEL_ID, "Task deadlines", NotificationManager.IMPORTANCE_HIGH)
        )
        val id = notification.getInt("taskId")
        val deadline = notification.getLong("deadline")
        val time = DateUtils.formatDateTime(
            context,
            deadline,
            DateUtils.FORMAT_SHOW_TIME or DateUtils.FORMAT_SHOW_DATE or
                DateUtils.FORMAT_SHOW_WEEKDAY or DateUtils.FORMAT_ABBREV_ALL,
        )
        val openApp = context.packageManager.getLaunchIntentForPackage(context.packageName)?.let {
            PendingIntent.getActivity(context, id, it, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        }
        manager.notify(
            NOTIFICATION_TAG,
            id,
            Notification.Builder(context, CHANNEL_ID)
                .setSmallIcon(R.drawable.todo_notification)
                .setContentTitle(notification.getString("title"))
                .setContentText("Due $time")
                .setCategory(Notification.CATEGORY_REMINDER)
                .setContentIntent(openApp)
                .setAutoCancel(true)
                .build(),
        )
    }

    private fun key(n: JSONObject) = "${n.getInt("taskId")}@${n.getLong("deadline")}@${n.getLong("fireAt")}"

    private fun parse(json: String?): List<JSONObject> = try {
        val array = JSONArray(json ?: "[]")
        (0 until array.length()).map { array.getJSONObject(it) }
    } catch (e: JSONException) {
        Log.e(TAG, "invalid notification schedule", e)
        emptyList()
    }
}

/** Receives the alarm of the earliest scheduled notification. */
class DeadlineAlarmReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val pending = goAsync()
        CoroutineScope(Dispatchers.IO).launch {
            try {
                DeadlineNotifier.check(context.applicationContext)
            } catch (e: Exception) {
                Log.e("DeadlineAlarmReceiver", "notification check failed", e)
            } finally {
                pending.finish()
            }
        }
    }
}
