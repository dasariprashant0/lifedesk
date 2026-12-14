package com.prashantdasari.munshi.alarms

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.util.TypedValue
import android.view.Gravity
import android.view.WindowManager
import android.widget.LinearLayout
import android.widget.TextView
import android.animation.ObjectAnimator
import android.animation.ValueAnimator
import android.content.res.ColorStateList
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.RippleDrawable
import android.text.TextUtils
import android.view.View
import androidx.core.widget.TextViewCompat
import org.json.JSONObject
import java.lang.ref.WeakReference
import java.util.Date

/** Full-screen ringing screen over the lock screen. Plain views so it works before the JS app starts. */
class RingActivity : Activity() {
  private lateinit var alarm: Alarm

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    alarm = intent.getStringExtra("alarm")?.let { Alarm.fromJson(JSONObject(it)) } ?: run {
      finish()
      return
    }
    current = WeakReference(this)
    showOverLockScreen()
    setContentView(buildView())
  }

  // singleInstance: a second Ring while this screen is up arrives here. Show the newer one, so Stop,
  // Snooze and Done act on the alarm that is actually ringing.
  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    val next = intent.getStringExtra("alarm")?.let { Alarm.fromJson(JSONObject(it)) } ?: return
    setIntent(intent)
    alarm = next
    setContentView(buildView())
  }

  private fun showOverLockScreen() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
      // Shown over the lock screen without dismissing it: on a phone with a PIN, dismissing would put the
      // PIN pad over Stop, so the alarm couldn't be silenced without unlocking.
      setShowWhenLocked(true)
      setTurnScreenOn(true)
    } else {
      @Suppress("DEPRECATION")
      window.addFlags(
        WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
          WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON,
      )
    }
    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    @Suppress("DEPRECATION")
    window.statusBarColor = Midnight.BACKGROUND
    @Suppress("DEPRECATION")
    window.navigationBarColor = Midnight.BACKGROUND
  }

  private fun buildView(): View {
    val dp = { v: Int -> TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v.toFloat(), resources.displayMetrics).toInt() }
    val private = AlarmStore(this).private
    val title = if (private) getString(R.string.munshi_private_title) else alarm.title
    val body = if (private) "" else alarm.body
    val locale = resources.configuration.locales[0]

    val root = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      setBackgroundColor(Midnight.BACKGROUND)
      fitsSystemWindows = true
      setPadding(dp(24), dp(24), dp(24), dp(24))
    }

    // Top line: a pulsing dot with "Ringing", and the app name, like the app's screen eyebrows.
    val top = LinearLayout(this).apply {
      orientation = LinearLayout.HORIZONTAL
      gravity = Gravity.CENTER_VERTICAL
    }
    val dot = View(this).apply {
      background = GradientDrawable().apply {
        shape = GradientDrawable.OVAL
        setColor(Midnight.ACCENT)
      }
    }
    top.addView(dot, LinearLayout.LayoutParams(dp(8), dp(8)).apply { marginEnd = dp(8) })
    top.addView(label(getString(R.string.munshi_ringing), Midnight.INK), LinearLayout.LayoutParams(0, WRAP, 1f))
    top.addView(label(getString(R.string.munshi_app_name), Midnight.MUTED))
    root.addView(top)
    pulse(dot)

    // Middle: date, the big time, then what it is for.
    val middle = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER_VERTICAL
    }
    val dateText = android.text.format.DateFormat.format(
      android.text.format.DateFormat.getBestDateTimePattern(locale, "EEEEdMMMM"),
      alarm.fireAtMs,
    ).toString()
    middle.addView(label(dateText, Midnight.MUTED))
    middle.addView(TextView(this).apply {
      text = android.text.format.DateFormat.getTimeFormat(this@RingActivity).format(Date(alarm.fireAtMs))
      setTextColor(Midnight.INK)
      typeface = Fonts.display(this@RingActivity)
      letterSpacing = -0.02f
      maxLines = 1
      includeFontPadding = false
      // Space Mono 96 per the design; shrinks rather than wraps at large font sizes or long 12-hour times.
      TextViewCompat.setAutoSizeTextTypeUniformWithConfiguration(this, 40, 96, 2, TypedValue.COMPLEX_UNIT_SP)
    }, LinearLayout.LayoutParams(MATCH, dp(112)).apply { topMargin = dp(8) })
    middle.addView(rule(dp), LinearLayout.LayoutParams(MATCH, dp(1)).apply { topMargin = dp(16); bottomMargin = dp(16) })
    middle.addView(TextView(this).apply {
      text = title
      setTextColor(Midnight.INK)
      setTextSize(TypedValue.COMPLEX_UNIT_SP, 22f)
      typeface = Fonts.text(this@RingActivity, title, medium = true)
      setLineSpacing(0f, 1.25f)
    })
    if (body.isNotEmpty()) {
      middle.addView(TextView(this).apply {
        text = body
        setTextColor(Midnight.MUTED)
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f)
        typeface = Fonts.text(this@RingActivity, body)
        setLineSpacing(0f, 1.4f)
      }, LinearLayout.LayoutParams(MATCH, WRAP).apply { topMargin = dp(8) })
    }
    root.addView(middle, LinearLayout.LayoutParams(MATCH, 0, 1f))

    // Bottom: Stop is the one solid lime button; Snooze and Mark done are outlined, side by side.
    root.addView(button(getString(R.string.munshi_action_stop), solid = true, dp) { send(AlarmReceiver.ACTION_DISMISS) },
      LinearLayout.LayoutParams(MATCH, dp(64)))
    val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
    row.addView(button(getString(R.string.munshi_action_snooze), solid = false, dp) { snoozeChoices(row, dp) },
      LinearLayout.LayoutParams(0, dp(56), 1f).apply { marginEnd = dp(6) })
    row.addView(button(getString(R.string.munshi_action_done), solid = false, dp) { send(AlarmReceiver.ACTION_DONE) },
      LinearLayout.LayoutParams(0, dp(56), 1f).apply { marginStart = dp(6) })
    root.addView(row, LinearLayout.LayoutParams(MATCH, WRAP).apply { topMargin = dp(12) })
    return root
  }

  /** Snooze opens three choices in place of Snooze and Mark done. */
  private fun snoozeChoices(row: LinearLayout, dp: (Int) -> Int) {
    row.removeAllViews()
    val now = System.currentTimeMillis()
    val tomorrow = java.util.Calendar.getInstance().apply {
      add(java.util.Calendar.DAY_OF_YEAR, 1)
      set(java.util.Calendar.HOUR_OF_DAY, 9)
      set(java.util.Calendar.MINUTE, 0)
      set(java.util.Calendar.SECOND, 0)
      set(java.util.Calendar.MILLISECOND, 0)
    }.timeInMillis
    listOf(
      R.string.munshi_snooze_10 to now + 10 * 60_000L,
      R.string.munshi_snooze_60 to now + 60 * 60_000L,
      R.string.munshi_snooze_tomorrow to tomorrow,
    ).forEachIndexed { i, (label, until) ->
      val choice = button(getString(label), solid = false, dp) { send(AlarmReceiver.ACTION_SNOOZE, until) }.apply {
        maxLines = 2
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
      }
      row.addView(choice,
        LinearLayout.LayoutParams(0, dp(56), 1f).apply {
          if (i > 0) marginStart = dp(4)
          if (i < 2) marginEnd = dp(4)
        })
    }
  }

  private fun label(text: String, color: Int) = TextView(this).apply {
    this.text = text.uppercase(resources.configuration.locales[0])
    setTextColor(color)
    setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
    typeface = Fonts.text(this@RingActivity, text, medium = true)
    letterSpacing = 0.08f
  }

  private fun rule(dp: (Int) -> Int) = View(this).apply { setBackgroundColor(Midnight.RULE) }

  private fun button(text: String, solid: Boolean, dp: (Int) -> Int, onClick: () -> Unit) = TextView(this).apply {
    this.text = text
    gravity = Gravity.CENTER
    setTextSize(TypedValue.COMPLEX_UNIT_SP, if (solid) 18f else 15f)
    typeface = Fonts.text(this@RingActivity, text, medium = true)
    setTextColor(if (solid) Midnight.ON_ACCENT else Midnight.INK)
    maxLines = 1
    ellipsize = TextUtils.TruncateAt.END
    setPadding(dp(12), 0, dp(12), 0)
    isClickable = true
    isFocusable = true
    contentDescription = text
    // Square corners and a 1px line: Monoline's radius is 0 and border-width 1.
    val shape = GradientDrawable().apply {
      setColor(if (solid) Midnight.ACCENT else Color.TRANSPARENT)
      if (!solid) setStroke(dp(1), Midnight.LINE)
    }
    background = RippleDrawable(ColorStateList.valueOf(if (solid) Midnight.PRESS_ON_ACCENT else Midnight.WASH), shape, null)
    setOnClickListener { onClick() }
  }

  /** A slow breathing dot, so the screen reads as live, not frozen. Skipped when animations are off. */
  private fun pulse(view: View) {
    if (android.provider.Settings.Global.getFloat(contentResolver, android.provider.Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f) return
    ObjectAnimator.ofFloat(view, View.ALPHA, 1f, 0.25f).apply {
      duration = 900
      repeatMode = ValueAnimator.REVERSE
      repeatCount = ValueAnimator.INFINITE
      start()
    }
  }

  private fun send(action: String, snoozeUntil: Long = 0L) {
    sendBroadcast(
      Intent(this, AlarmReceiver::class.java)
        .setAction(action)
        .putExtra(AlarmReceiver.EXTRA_CODE, alarm.requestCode)
        .putExtra(AlarmReceiver.EXTRA_KEY, alarm.key)
        .putExtra(AlarmReceiver.EXTRA_ALARM, alarm.toJson().toString())
        .putExtra(AlarmReceiver.EXTRA_SNOOZE_UNTIL, snoozeUntil),
    )
    finish()
  }

  @Deprecated("Back does nothing while ringing; use Stop or Done.")
  override fun onBackPressed() {
  }

  override fun onDestroy() {
    if (current?.get() === this) current = null
    super.onDestroy()
  }

  companion object {
    private const val MATCH = LinearLayout.LayoutParams.MATCH_PARENT
    private const val WRAP = LinearLayout.LayoutParams.WRAP_CONTENT
    private var current: WeakReference<RingActivity>? = null

    fun intent(context: Context, alarm: Alarm): Intent =
      Intent(context, RingActivity::class.java)
        .putExtra("alarm", alarm.toJson().toString())
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_NO_USER_ACTION)

    fun finishAll() {
      current?.get()?.finish()
      current = null
    }
  }
}
