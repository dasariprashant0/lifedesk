package com.prashantdasari.munshi.alarms

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.view.View
import android.widget.RemoteViews
import org.json.JSONObject
import java.util.Calendar

/** The home screen widget. The app pushes what to show with setWidget; the system asks for redraws. */
class WidgetProvider : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    val views = Widget.views(context)
    ids.forEach { manager.updateAppWidget(it, views) }
  }
}

object Widget {
  private const val PREFS = "munshi_widget"
  private const val KEY = "data"
  private val ROWS = listOf(
    Triple(R.id.munshi_widget_row1, R.id.munshi_widget_title1, R.id.munshi_widget_when1),
    Triple(R.id.munshi_widget_row2, R.id.munshi_widget_title2, R.id.munshi_widget_when2),
    Triple(R.id.munshi_widget_row3, R.id.munshi_widget_title3, R.id.munshi_widget_when3),
  )

  /** Stores `{ heading, empty, rows: [{ title, on, at? }] }` from the app and redraws every widget. */
  fun save(context: Context, json: String) {
    context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(KEY, json).apply()
    refresh(context)
  }

  fun refresh(context: Context) {
    val manager = AppWidgetManager.getInstance(context)
    val ids = manager.getAppWidgetIds(ComponentName(context, WidgetProvider::class.java))
    if (ids.isEmpty()) return
    val views = views(context)
    ids.forEach { manager.updateAppWidget(it, views) }
  }

  fun views(context: Context): RemoteViews {
    val v = RemoteViews(context.packageName, R.layout.munshi_widget)
    val data = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, null)
      ?.let { runCatching { JSONObject(it) }.getOrNull() }
    // App lock on: no titles on the home screen, same as the lock screen.
    val hidden = AlarmStore(context).private
    v.setTextViewText(R.id.munshi_widget_heading, data?.optString("heading")?.ifEmpty { null }
      ?: context.getString(R.string.munshi_widget_heading))
    val rows = data?.optJSONArray("rows")
    val count = minOf(rows?.length() ?: 0, ROWS.size)
    ROWS.forEachIndexed { i, (row, title, whenId) ->
      if (i < count) {
        val r = rows!!.getJSONObject(i)
        v.setViewVisibility(row, View.VISIBLE)
        v.setTextViewText(title, if (hidden) context.getString(R.string.munshi_private_title) else r.optString("title"))
        v.setTextViewText(whenId, whenText(context, r.optString("on"), r.optString("at").ifEmpty { null }))
      } else {
        v.setViewVisibility(row, View.GONE)
      }
    }
    v.setViewVisibility(R.id.munshi_widget_empty, if (count == 0) View.VISIBLE else View.GONE)
    v.setTextViewText(R.id.munshi_widget_empty, data?.optString("empty")?.ifEmpty { null }
      ?: context.getString(R.string.munshi_widget_empty))

    context.packageManager.getLaunchIntentForPackage(context.packageName)?.let { launch ->
      val open = PendingIntent.getActivity(context, 0, launch,
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
      v.setOnClickPendingIntent(R.id.munshi_widget_root, open)
    }
    return v
  }

  /** "Today", "Tomorrow", "In 3 days", "2 days late", with the time when there is one. */
  private fun whenText(context: Context, on: String, at: String?): String {
    val days = daysFromToday(on) ?: return on
    val r = context.resources
    val word = when {
      days < 0 -> r.getQuantityString(R.plurals.munshi_widget_late, -days, -days)
      days == 0 -> context.getString(R.string.munshi_widget_today)
      days == 1 -> context.getString(R.string.munshi_widget_tomorrow)
      else -> r.getQuantityString(R.plurals.munshi_widget_in_days, days, days)
    }
    return if (at != null) "$word · $at" else word
  }

  /** Whole local days from today to a yyyy-MM-dd date. Calendar, not java.time, so API 24 works. */
  private fun daysFromToday(on: String): Int? {
    val parts = on.split("-").mapNotNull { it.toIntOrNull() }
    if (parts.size != 3) return null
    // Noon, so a daylight-saving shift never tips the count by a day.
    fun noon(c: Calendar) = c.apply {
      set(Calendar.HOUR_OF_DAY, 12); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0)
    }.timeInMillis
    val today = noon(Calendar.getInstance())
    val target = noon(Calendar.getInstance().apply { set(parts[0], parts[1] - 1, parts[2]) })
    return Math.round((target - today) / 86_400_000.0).toInt()
  }
}
