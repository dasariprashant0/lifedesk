#!/usr/bin/env bash
# Drives the release APK on an emulator with Maestro and collects screenshots and alarm evidence in tour/.
# Run by .github/workflows/ui-tour.yml inside the emulator. Every step keeps going on failure so one
# broken screen doesn't hide the rest; failures are listed in tour/failures.txt.
set -u
PKG=com.prashantdasari.munshi
APK=apps/mobile/android/app/build/outputs/apk/release/app-release.apk
OUT=$PWD/tour
M=$HOME/.maestro/bin/maestro
mkdir -p "$OUT"
: > "$OUT/failures.txt"

flow() { # flow <file> [prefix]
  adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS > /dev/null 2>&1
  (cd "$OUT" && "$M" test -e P="${2:-en}" "$OLDPWD/.maestro/$1" --test-output-dir "$OUT/maestro-${2:-en}-${1%.yaml}") \
    || echo "$1 (${2:-en})" >> "$OUT/failures.txt"
}

until [ "$(adb shell getprop sys.boot_completed | tr -d '\r')" = 1 ]; do sleep 2; done
# Let the launcher settle, and keep system "isn't responding" dialogs off the screen.
sleep 30
adb shell settings put global hide_error_dialogs 1
adb install -r "$APK"
adb shell pm grant $PKG android.permission.POST_NOTIFICATIONS || true
adb logcat -c

flow onboarding.yaml
flow screens.yaml en
flow add.yaml
flow plan.yaml

# Alarm path: allow exact alarms, book the 10 s test ring, lock the phone, then look for the ring.
adb shell appops set $PKG SCHEDULE_EXACT_ALARM allow || true
flow test-ring.yaml
adb shell input keyevent KEYCODE_SLEEP
sleep 14
adb exec-out screencap -p > "$OUT/41-ring-locked.png"
adb shell dumpsys audio > "$OUT/ring-audio.txt"
adb shell dumpsys activity activities > "$OUT/ring-activities.txt"
adb shell dumpsys activity services $PKG > "$OUT/ring-services.txt"
adb shell dumpsys notification --noredact > "$OUT/ring-notifications.txt"
sleep 5
adb exec-out screencap -p > "$OUT/42-ring-locked-later.png"
flow ring-stop.yaml
adb shell dumpsys alarm | grep -A3 "com.prashantdasari.munshi" > "$OUT/snooze-alarms.txt" || true
adb shell dumpsys appwidget > "$OUT/appwidget.txt"
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard || true

# Dark mode, large text, Hindi.
adb shell cmd uimode night yes
flow screens.yaml dark
adb shell cmd uimode night no
adb shell settings put system font_scale 1.3
flow screens.yaml font130
adb shell settings put system font_scale 1.0
flow hindi.yaml
flow screens.yaml hi

adb logcat -d > "$OUT/logcat.txt"
grep -E -A30 "FATAL EXCEPTION|ReactNativeJS.*(Error|Warn)" "$OUT/logcat.txt" | head -200 > "$OUT/errors.txt" || true
echo "failed flows:"; cat "$OUT/failures.txt"
