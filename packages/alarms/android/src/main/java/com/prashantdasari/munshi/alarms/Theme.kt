package com.prashantdasari.munshi.alarms

import android.content.Context
import android.graphics.Color
import android.graphics.Typeface

/**
 * Monoline's midnight theme with the orange set (its accent is lime), copied from
 * packages/ui/vendor/monoline/native.json. The ringing screen always uses it (docs/design/design-system.md),
 * so it is unmistakable half-awake. Keep in step with that file.
 */
object Midnight {
  val BACKGROUND = Color.parseColor("#060B1A")
  val INK = Color.parseColor("#DDE3F5")
  val MUTED = Color.parseColor("#7680A5")
  val ACCENT = Color.parseColor("#AAFF00")
  val ON_ACCENT = Color.parseColor("#060B1A")
  /** rule: ink at 20% */
  val RULE = Color.argb(51, 221, 227, 245)
  /** Outlined buttons: ink at 45%, so they read as controls on the dark ground. */
  val LINE = Color.argb(115, 221, 227, 245)
  /** wash-2: ink at 9%, the pressed state */
  val WASH = Color.argb(23, 221, 227, 245)
  val PRESS_ON_ACCENT = Color.argb(40, 6, 11, 26)
}

/**
 * The app's fonts, embedded by expo-font into the APK's assets/fonts (apps/mobile/app.config.ts). The ring
 * screen runs before JS starts, so it loads them directly. Text with Devanagari gets Noto Sans Devanagari,
 * because DM Mono and Space Mono have no Devanagari glyphs.
 */
object Fonts {
  private val cache = HashMap<String, Typeface>()

  private fun load(context: Context, file: String, fallback: Typeface): Typeface =
    cache.getOrPut(file) {
      try {
        Typeface.createFromAsset(context.assets, "fonts/$file.ttf")
      } catch (_: Exception) {
        fallback
      }
    }

  private fun isDevanagari(text: String) = text.any { it in '\u0900'..'\u097F' }

  fun display(context: Context): Typeface = load(context, "SpaceMono_700Bold", Typeface.MONOSPACE)

  fun text(context: Context, text: String, medium: Boolean = false): Typeface = when {
    isDevanagari(text) -> load(context, if (medium) "NotoSansDevanagari_500Medium" else "NotoSansDevanagari_400Regular", Typeface.DEFAULT)
    else -> load(context, if (medium) "DMMono_500Medium" else "DMMono_400Regular", Typeface.MONOSPACE)
  }
}
