package com.prashantdasari.munshi.alarms

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import java.util.TimeZone

/**
 * Re-books everything in the store after boot, an app update, a clock or zone change, or the exact-alarm
 * permission being granted. Alarms whose time passed while the phone was off are recorded as missed,
 * except ones only a few minutes late, which still fire now.
 *
 * After a time zone change, alarms for items that followed the old zone keep their wall-clock time in the
 * new one ("8 am medicine" rings at 8 am where you landed), the same rule the app applies to the items
 * themselves on its next open. Without this, they would ring at the old home time until then.
 */
class RebookReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    // Exported for the system broadcasts below; anything else sent straight to this receiver is ignored.
    if (intent.action !in ACTIONS) return
    rebookAll(context, System.currentTimeMillis())
  }

  companion object {
    /**
     * The instant that shows the same wall-clock time in [to] as [ms] showed in [from]. Two passes settle
     * the offset when the target time sits near a daylight-saving change.
     */
    fun sameWallClock(ms: Long, from: TimeZone, to: TimeZone): Long {
      val local = ms + from.getOffset(ms)
      var guess = local - to.getOffset(local)
      guess = local - to.getOffset(guess)
      return guess
    }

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
      followZone(store)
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

    /** Moves alarms booked in the phone's previous zone to the same wall-clock time in the current one. */
    private fun followZone(store: AlarmStore) {
      val current = TimeZone.getDefault()
      val previous = store.deviceZone
      store.deviceZone = current.id
      if (previous == null || previous == current.id) return
      val from = TimeZone.getTimeZone(previous)
      for (alarm in store.all()) {
        if (alarm.tz != previous) continue
        // fireAt (the planner's ISO string) is left alone: the app re-plans on its next open, sees the
        // item's new zone and replaces this alarm with one whose fireAt matches. The alarm takes the new
        // zone too, so a trip there and back without opening the app brings it home again.
        store.put(alarm.copy(fireAtMs = sameWallClock(alarm.fireAtMs, from, current), tz = current.id))
      }
    }
  }
}
