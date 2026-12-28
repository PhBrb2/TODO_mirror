package dev.phbrb.todo.assistant

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore

/**
 * One-way mirror of the web app's localStorage state (`todo-mwe-state` JSON).
 * While the app is open the WebView is the source of truth and pushes the full
 * state JSON here on every save; native components (widget, notifications) read it.
 * While the app is closed, [AssistantRunner] may change the state here; the web
 * app takes that over when it starts.
 */
val Context.mirrorDataStore: DataStore<Preferences> by preferencesDataStore(name = "todo_mirror")

object MirrorKeys {
    /** Full `{schemaVersion, state}` JSON, same format as localStorage. */
    val STATE_JSON = stringPreferencesKey("stateJson")
    /** True while [STATE_JSON] holds changes by an assistant that the web app has not taken over. */
    val CHANGED_BY_ASSISTANT = booleanPreferencesKey("changedByAssistant")
    /** Compact precomputed widget payload: JSON array of {title}. */
    val WIDGET_JSON = stringPreferencesKey("widgetJson")
    /** Scheduled deadline notifications: JSON array of {taskId, title, deadline, fireAt}. */
    val NOTIFICATIONS_JSON = stringPreferencesKey("notificationsJson")
}
