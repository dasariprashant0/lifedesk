package com.prashantdasari.munshi.alarms

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/**
 * Re-books everything in the store after boot, an app update, a clock or zone change, or the exact-alarm
 * permission being granted. Alarms whose time passed while the phone was off are recorded as missed,
 * except ones only a few minutes late, which still fire now.
 */
class RebookReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    // Exported for the system broadcasts below; anything else sent straight to this receiver is ignored.
    if (intent.action !in ACTIONS) return
    rebookAll(context, System.currentTimeMillis())
  }

  companion object {
    private val ACTIONS = setOf(
      Intent.ACTION_BOOT_COMPLETED,
      Intent.ACTION_LOCKED_BOOT_COMPLETED,
      Intent.ACTION_MY_PACKAGE_REPLACED,
      Intent.ACTION_TIME_CHANGED,
      Intent.ACTION_TIMEZONE_CHANGED,
      "android.intent.action.QUICKBOOT_POWERON",
      "com.htc.intent.action.QUICKBOOT_POWERON",
      "android.app.action.SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED",
    )

    private const val LATE_GRACE_MS = 15 * 60 * 1000L
    private const val LATE_DELAY_MS = 5 * 1000L

    fun rebookAll(context: Context, now: Long) {
      val store = AlarmStore(context)
      Notifications.ensureChannels(context)
      for (alarm in store.all()) {
        when {
          alarm.fireAtMs >= now -> Scheduler.schedule(context, alarm)
          // The stored row keeps its fireAt so the planner's diff still matches; only the OS time moves.
          now - alarm.fireAtMs <= LATE_GRACE_MS -> Scheduler.schedule(context, alarm.copy(fireAtMs = now + LATE_DELAY_MS))
          else -> {
            store.remove(alarm.requestCode)
            store.addEvent(alarm.key, "missed", now, alarm.fireAtMs)
          }
        }
      }
    }
  }
}
