package dev.phbrb.todo.assistant

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/**
 * After a reboot or app update: re-enqueues the periodic widget recompute, whose
 * immediate first run also sets the deadline notification alarm again.
 */
class WidgetBootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_BOOT_COMPLETED || intent.action == Intent.ACTION_MY_PACKAGE_REPLACED) {
            WidgetRecomputeWorker.enqueue(context)
        }
    }
}
