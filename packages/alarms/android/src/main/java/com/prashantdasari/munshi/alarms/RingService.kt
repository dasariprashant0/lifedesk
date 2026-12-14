package com.prashantdasari.munshi.alarms

import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.media.AudioManager
import android.media.MediaPlayer
import android.media.Ringtone
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import androidx.core.app.ServiceCompat

/**
 * Plays a Ring alarm on the alarm stream (USAGE_ALARM), so it is heard with the ringer on silent, looping
 * until Stop, Done or five minutes. Runs as a foreground service so OEM task killers leave it alone.
 */
class RingService : Service() {
  private var player: MediaPlayer? = null
  private var ringtone: Ringtone? = null
  /** The alarm volume to put back after ringing, when the ring had to raise it from zero. */
  private var restoreVolume: Int? = null
  private var vibrator: Vibrator? = null
  private var wakeLock: PowerManager.WakeLock? = null
  private var current: Alarm? = null
  private val handler = Handler(Looper.getMainLooper())
  private val timeout = Runnable { onTimeout() }

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    if (intent?.action == ACTION_STOP) {
      val code = intent.getIntExtra(AlarmReceiver.EXTRA_CODE, Int.MIN_VALUE)
      val itemId = intent.getStringExtra(EXTRA_ITEM)
      val matches = when {
        itemId != null -> itemId == current?.itemId
        else -> code == Int.MIN_VALUE || code == current?.requestCode
      }
      if (matches) stopRinging()
      // Started only to stop and nothing was ringing: don't linger as a started service.
      if (current == null) stopSelf()
      return START_NOT_STICKY
    }
    val alarm = intent?.let(::alarmFrom) ?: run {
      stopSelf()
      return START_NOT_STICKY
    }
    // A newer alarm replaces one already ringing; the older one stays in the shade.
    current?.let { stopSound() }
    current = alarm
    val type = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      ServiceInfo.FOREGROUND_SERVICE_TYPE_SYSTEM_EXEMPTED
    } else 0
    try {
      ServiceCompat.startForeground(this, alarm.requestCode, Notifications.buildRing(this, alarm, silent = true), type)
    } catch (e: Exception) {
      // Refused (OEM or OS policy): the insistent alarm-channel notification still rings through silent mode.
      Notifications.notify(this, alarm.requestCode, Notifications.buildRing(this, alarm, silent = false))
      current = null
      stopSelf()
      return START_NOT_STICKY
    }
    acquireWakeLock()
    startSound()
    handler.removeCallbacks(timeout)
    handler.postDelayed(timeout, RING_MS)
    return START_NOT_STICKY
  }

  private val alarmAttributes: AudioAttributes = AudioAttributes.Builder()
    .setUsage(AudioAttributes.USAGE_ALARM)
    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
    .build()

  /**
   * The phone's alarm tone first. Some skins (HyperOS, OriginOS) hand back a tone this app can't open,
   * which used to leave only vibration, so it falls through to the system default, the tone bundled with
   * the app, and finally the Ringtone API. A ring is never silent because one source failed.
   */
  private fun soundSources(): List<Uri> = listOfNotNull(
    RingtoneManager.getActualDefaultRingtoneUri(this, RingtoneManager.TYPE_ALARM),
    RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM),
    Uri.parse("android.resource://$packageName/${R.raw.munshi_alarm}"),
    RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE),
  ).distinct()

  private fun play(uri: Uri): MediaPlayer? {
    val p = MediaPlayer()
    return try {
      p.setAudioAttributes(alarmAttributes)
      p.setDataSource(this, uri)
      p.isLooping = true
      p.prepare()
      p.start()
      p
    } catch (_: Exception) {
      p.release()
      null
    }
  }

  /** An alarm stream turned all the way down would make the ring silent; like a clock app, ring anyway. */
  private fun raiseMutedAlarmVolume() {
    val am = getSystemService(AudioManager::class.java)
    if (am.getStreamVolume(AudioManager.STREAM_ALARM) > 0) return
    try {
      val max = am.getStreamMaxVolume(AudioManager.STREAM_ALARM)
      am.setStreamVolume(AudioManager.STREAM_ALARM, maxOf(1, max * 2 / 3), 0)
      restoreVolume = 0
    } catch (_: SecurityException) {
      // Do Not Disturb without policy access refuses volume changes; the ring tries anyway.
    }
  }

  private fun startSound() {
    raiseMutedAlarmVolume()
    player = soundSources().firstNotNullOfOrNull(::play)
    if (player == null) {
      ringtone = soundSources().firstNotNullOfOrNull { uri ->
        RingtoneManager.getRingtone(this, uri)?.apply {
          audioAttributes = alarmAttributes
          if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) isLooping = true
          play()
        }
      }
    }
    vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      getSystemService(VibratorManager::class.java).defaultVibrator
    } else {
      @Suppress("DEPRECATION")
      getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
    }
    val pattern = longArrayOf(0, 800, 600)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      vibrator?.vibrate(VibrationEffect.createWaveform(pattern, 0))
    } else {
      @Suppress("DEPRECATION")
      vibrator?.vibrate(pattern, 0)
    }
  }

  private fun stopSound() {
    player?.run {
      try {
        stop()
      } catch (_: Exception) {
      }
      release()
    }
    player = null
    ringtone?.stop()
    ringtone = null
    vibrator?.cancel()
    restoreVolume?.let { volume ->
      try {
        getSystemService(AudioManager::class.java).setStreamVolume(AudioManager.STREAM_ALARM, volume, 0)
      } catch (_: SecurityException) {
      }
    }
    restoreVolume = null
  }

  private fun onTimeout() {
    current?.let {
      val event = AlarmStore(this).addEvent(it.key, "timeout", System.currentTimeMillis())
      MunshiAlarmsModule.emit(event)
      Notifications.cancel(this, it.requestCode)
    }
    stopRinging()
  }

  private fun stopRinging() {
    handler.removeCallbacks(timeout)
    stopSound()
    current = null
    ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE)
    wakeLock?.let { if (it.isHeld) it.release() }
    wakeLock = null
    stopSelf()
    RingActivity.finishAll()
  }

  private fun acquireWakeLock() {
    if (wakeLock?.isHeld == true) return
    wakeLock = getSystemService(PowerManager::class.java)
      .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "munshi:ring")
      .apply { acquire(RING_MS + 10_000) }
  }

  override fun onDestroy() {
    handler.removeCallbacks(timeout)
    stopSound()
    wakeLock?.let { if (it.isHeld) it.release() }
    super.onDestroy()
  }

  companion object {
    private const val ACTION_STOP = "com.prashantdasari.munshi.alarms.STOP_RING"
    private const val RING_MS = 5 * 60 * 1000L
    private const val EXTRA_ITEM = "itemId"

    fun intent(context: Context, alarm: Alarm): Intent =
      Intent(context, RingService::class.java).putExtra("alarm", alarm.toJson().toString())

    private fun alarmFrom(intent: Intent): Alarm? =
      intent.getStringExtra("alarm")?.let { Alarm.fromJson(org.json.JSONObject(it)) }

    /** Stops the ring if it belongs to `itemId`. Safe if nothing is ringing. */
    fun stopItem(context: Context, itemId: String) {
      try {
        context.startService(Intent(context, RingService::class.java).setAction(ACTION_STOP).putExtra(EXTRA_ITEM, itemId))
      } catch (_: Exception) {
      }
    }

    /** Stops the ring for `requestCode`, or whatever is ringing when null. Safe if nothing is ringing. */
    fun stop(context: Context, requestCode: Int? = null) {
      val i = Intent(context, RingService::class.java).setAction(ACTION_STOP)
      if (requestCode != null) i.putExtra(AlarmReceiver.EXTRA_CODE, requestCode)
      try {
        context.startService(i)
      } catch (_: Exception) {
        // Not running and can't start from background: nothing is ringing.
      }
    }
  }
}
