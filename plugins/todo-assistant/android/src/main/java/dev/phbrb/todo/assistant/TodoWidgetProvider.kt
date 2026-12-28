package dev.phbrb.todo.assistant

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Color
import android.os.Bundle
import android.util.Log
import android.util.TypedValue
import kotlin.math.roundToInt
import android.view.View
import android.widget.RemoteViews
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import org.json.JSONArray

/**
 * Home-screen widget showing a very compact view of the highlighted tasks.
 * Reads the mirrored state from [mirrorDataStore] (cold start) or the in-memory
 * cache (warm), so it works even while the app is not running.
 */
class TodoWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        for (id in appWidgetIds) {
            try {
                updateWidget(context, appWidgetManager, id)
            } catch (e: Exception) {
                // Never let onUpdate throw: a crash here makes the launcher show
                // "widget could not be added". Fall back to an empty card.
                Log.e("TodoWidgetProvider", "updateWidget failed for $id", e)
                try {
                    val views = RemoteViews(context.packageName, R.layout.todo_widget)
                    for (i in 0 until MAX_ROWS) views.setViewVisibility(ROW_WRAP_IDS[i], View.GONE)
                    views.setViewVisibility(R.id.widget_empty, View.VISIBLE)
                    appWidgetManager.updateAppWidget(id, views)
                } catch (_: Exception) {
                }
            }
        }
    }

    override fun onAppWidgetOptionsChanged(context: Context, appWidgetManager: AppWidgetManager, appWidgetId: Int, newOptions: Bundle) {
        super.onAppWidgetOptionsChanged(context, appWidgetManager, appWidgetId, newOptions)
        try {
            updateWidget(context, appWidgetManager, appWidgetId)
        } catch (e: Exception) {
            Log.e("TodoWidgetProvider", "update on resize failed for $appWidgetId", e)
        }
    }

    companion object {
        private const val MAX_ROWS = 6
        private const val BASE_TEXT_SP = 13f

        /** Widget height in launcher cells from the options bundle (cells*70-30 dp). */
        private fun widgetCells(appWidgetManager: AppWidgetManager, appWidgetId: Int): Int {
            return try {
                val h = appWidgetManager.getAppWidgetOptions(appWidgetId)
                    ?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0) ?: 0
                ((h + 30) / 70f).roundToInt().coerceAtLeast(1)
            } catch (_: Exception) {
                2
            }
        }

        /** Font scale per widget height: 1x1 -> 0.9, 2x2 -> 1.1, 3x3 -> 1.3, 4x4+ -> 1.5. */
        private fun scaleForCells(cells: Int): Float = when (cells) {
            1 -> 0.9f
            2 -> 1.1f
            3 -> 1.3f
            else -> 1.5f
        }
        private val ROW_WRAP_IDS = intArrayOf(R.id.rowwrap0, R.id.rowwrap1, R.id.rowwrap2, R.id.rowwrap3, R.id.rowwrap4, R.id.rowwrap5)
        private val ROW_IDS = intArrayOf(R.id.row0, R.id.row1, R.id.row2, R.id.row3, R.id.row4, R.id.row5)
        private val STRIPE_IDS = intArrayOf(R.id.stripe0, R.id.stripe1, R.id.stripe2, R.id.stripe3, R.id.stripe4, R.id.stripe5)
        /** Importance (priority) stripes, drawn immediately left of the difficulty stripes. */
        private val IMP_STRIPE_IDS = intArrayOf(R.id.impstripe0, R.id.impstripe1, R.id.impstripe2, R.id.impstripe3, R.id.impstripe4, R.id.impstripe5)

        /** The web app's 6 rainbow stops for fun tasks (.task.fun::after, top to bottom). */
        private val RAINBOW_COLORS = intArrayOf(
            0xFFFF5F6D.toInt(), 0xFFFFC371.toInt(), 0xFFF9F871.toInt(),
            0xFF7BED9F.toInt(), 0xFF70A1FF.toInt(), 0xFFE056FD.toInt()
        )

        /** 1x6 vertical rainbow bitmap; the stripe ImageView's fitXY stretches it into 6 bands. */
        @Volatile
        private var rainbowStripe: Bitmap? = null

        private fun rainbowStripeBitmap(): Bitmap {
            rainbowStripe?.let { return it }
            val bmp = Bitmap.createBitmap(1, RAINBOW_COLORS.size, Bitmap.Config.ARGB_8888)
            for (i in RAINBOW_COLORS.indices) bmp.setPixel(0, i, RAINBOW_COLORS[i])
            rainbowStripe = bmp
            return bmp
        }

        /** Difficulty stripe colors matching the web app's --diff-color values. */
        private fun difficultyColor(difficulty: String): Int = when (difficulty) {
            "easy" -> 0xFF70C4AE.toInt()
            "medium" -> 0xFFE9A470.toInt()
            "hard" -> 0xFFE08E87.toInt()
            "fun" -> 0xFFD63384.toInt()
            else -> 0xFF8A86A3.toInt()
        }

        /** Last widget payload seen in this process; avoids a disk read when warm. */
        @Volatile
        var cachedWidgetJson: String? = null

        private fun readWidgetJson(context: Context): String {
            cachedWidgetJson?.let { return it }
            // Cold start: read the mirror from DataStore (small file, one-shot).
            return try {
                runBlocking { context.mirrorDataStore.data.first()[MirrorKeys.WIDGET_JSON] } ?: "[]"
            } catch (e: Exception) {
                Log.e("TodoWidgetProvider", "failed to read mirror", e)
                "[]"
            }
        }

        fun updateWidget(context: Context, appWidgetManager: AppWidgetManager, appWidgetId: Int) {
            val views = RemoteViews(context.packageName, R.layout.todo_widget)
            val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)
            if (launch != null) {
                views.setOnClickPendingIntent(
                    R.id.widget_root,
                    PendingIntent.getActivity(
                        context,
                        0,
                        launch,
                        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                    )
                )
            }
            val items = try {
                JSONArray(readWidgetJson(context))
            } catch (_: Exception) {
                JSONArray()
            }
            val cells = widgetCells(appWidgetManager, appWidgetId)
            val scale = scaleForCells(cells)
            // Small widgets (2x2 and below): short title so it does not wrap.
            views.setTextViewText(R.id.widget_title, if (cells <= 2) "TODO" else context.getString(R.string.todo_widget_title))
            views.setTextViewTextSize(R.id.widget_title, TypedValue.COMPLEX_UNIT_SP, BASE_TEXT_SP * scale)
            // Spacing adapts to widget size: 3x3+ gets a slightly larger gap between
            // cards; 2x2 and below gets slightly less padding inside the card.
            val dm = context.resources.displayMetrics
            val gapTopPx = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, if (cells >= 3) 4f else 2f, dm).toInt()
            val padTopPx = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, if (cells <= 2) 3f else 5f, dm).toInt()
            val padBottomPx = padTopPx
            val padStartPx = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, 10f, dm).toInt()
            val padEndPx = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, 16f, dm).toInt()
            var shown = 0
            for (i in 0 until minOf(items.length(), MAX_ROWS)) {
                val obj = items.optJSONObject(i) ?: continue
                views.setTextViewText(ROW_IDS[i], obj.optString("title", ""))
                views.setTextViewTextSize(ROW_IDS[i], TypedValue.COMPLEX_UNIT_SP, BASE_TEXT_SP * scale)
                views.setViewPadding(ROW_WRAP_IDS[i], 0, gapTopPx, 0, 0)
                views.setViewPadding(ROW_IDS[i], padStartPx, padTopPx, padEndPx, padBottomPx)
                // Importance stripe (left of the difficulty stripe): tinted with the
                // impColor hex from the payload (same scale as the web app's --imp-color).
                val impHex = obj.optString("impColor", "")
                val impColor = try {
                    Color.parseColor(if (impHex.startsWith("#")) impHex else "#$impHex")
                } catch (_: Exception) {
                    0xFF8A86A3.toInt() // muted gray fallback
                }
                views.setInt(IMP_STRIPE_IDS[i], "setColorFilter", impColor)
                if (obj.optBoolean("fun", false)) {
                    // Fun tasks get the 6-band rainbow stripe (like the web app's .task.fun
                    // gradient). The stripe is an ImageView with android:src, so swap the
                    // src via setImageViewBitmap; fitXY stretches the 1x6 bitmap into bands.
                    views.setImageViewBitmap(STRIPE_IDS[i], rainbowStripeBitmap())
                } else {
                    views.setInt(STRIPE_IDS[i], "setColorFilter", difficultyColor(obj.optString("difficulty", "")))
                }
                views.setViewVisibility(ROW_WRAP_IDS[i], View.VISIBLE)
                shown++
            }
            for (i in shown until MAX_ROWS) views.setViewVisibility(ROW_WRAP_IDS[i], View.GONE)
            views.setViewVisibility(R.id.widget_empty, if (shown == 0) View.VISIBLE else View.GONE)
            appWidgetManager.updateAppWidget(appWidgetId, views)
        }

        /** Recomputes the highlights from the mirrored state and shows them. */
        suspend fun refresh(context: Context) {
            val stateJson = context.mirrorDataStore.data.first()[MirrorKeys.STATE_JSON] ?: return
            val widgetJson = WidgetRanker.computeWidgetJson(context, stateJson) ?: return
            context.mirrorDataStore.updateData { prefs ->
                prefs.toMutablePreferences().apply { this[MirrorKeys.WIDGET_JSON] = widgetJson }
            }
            cachedWidgetJson = widgetJson
            updateAll(context)
        }

        fun updateAll(context: Context) {
            val mgr = AppWidgetManager.getInstance(context)
            val ids = mgr.getAppWidgetIds(ComponentName(context, TodoWidgetProvider::class.java))
            for (id in ids) updateWidget(context, mgr, id)
        }
    }
}
