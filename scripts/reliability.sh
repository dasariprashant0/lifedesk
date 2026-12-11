#!/usr/bin/env bash
# Tries to make a far-ahead alarm fail the way phones make alarms fail, then checks it still rings.
# Run by .github/workflows/reliability.yml inside an Android 14 emulator. Results go to tour/reliability.txt
# as PASS/FAIL lines; the job fails if any check fails.
#
#  1. booked   An alarm ~60 days ahead is with Android right after saving (no waiting for the watchdog).
#  2. idle     Still booked after the app is killed, the phone is forced into deep Doze and the app is put
#              in the "rare" standby bucket.
#  3. reboot   Still booked, at the same instant, after a reboot.
#  4. zone     After moving the phone to Tokyo, re-timed to the same wall-clock time there; after moving
#              back, the original instant again.
#  5. rings    With the screen locked and the clock jumped to 90 s before it, the ring screen shows over the
#              lock screen and an alarm-usage player is running.
set -u
PKG=com.prashantdasari.munshi
APK=apps/mobile/android/app/build/outputs/apk/release/app-release.apk
OUT=$PWD/tour
M=$HOME/.maestro/bin/maestro
mkdir -p "$OUT"
R=$OUT/reliability.txt
: > "$R"
: > "$OUT/failures.txt"

flow() { # flow <file> [env...]
  local f=$1; shift
  adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS > /dev/null 2>&1
  (cd "$OUT" && "$M" test "$@" "$OLDPWD/.maestro/$f" --test-output-dir "$OUT/maestro-${f%.yaml}") \
    || echo "$f" >> "$OUT/failures.txt"
}
check() { # check <name> <ok 0|1> <detail>
  if [ "$2" = 0 ]; then echo "PASS $1: $3" >> "$R"; else echo "FAIL $1: $3" >> "$R"; fi
  echo "$1 -> $2 ($3)"
}
boot() {
  adb wait-for-device
  until [ "$(adb shell getprop sys.boot_completed | tr -d '\r')" = 1 ]; do sleep 2; done
  sleep 20
  adb shell settings put global hide_error_dialogs 1
}
# Fire times (ms) of the app's alarms that Android holds, one per line.
booked() { adb shell dumpsys alarm | grep -E "origWhen [0-9]+ .*$PKG" | sed -E 's/.*origWhen ([0-9]+).*/\1/' | sort -u; }
has() { booked | grep -qx "$1"; }
ms() { python3 -c "import sys,datetime,zoneinfo; d=datetime.datetime.strptime(sys.argv[1]+' '+sys.argv[2],'%Y-%m-%d %H:%M').replace(tzinfo=zoneinfo.ZoneInfo(sys.argv[3])); print(int(d.timestamp()*1000))" "$@"; }

boot
adb root > /dev/null; sleep 3; adb wait-for-device
ZONE=$(adb shell getprop persist.sys.timezone | tr -d '\r'); ZONE=${ZONE:-UTC}
adb shell settings put global auto_time 0
adb shell settings put global auto_time_zone 0
adb install -r "$APK"
adb shell pm grant $PKG android.permission.POST_NOTIFICATIONS || true
adb shell appops set $PKG SCHEDULE_EXACT_ALARM allow || true
adb shell dumpsys deviceidle whitelist -$PKG > /dev/null 2>&1 || true
adb logcat -c

DAY=$(date -u -d '+60 days' +%Y-%m-%d)
WORDS=$(date -u -d "$DAY" '+%-d %b %Y')
TARGET=$(ms "$DAY" 07:00 "$ZONE")
echo "zone $ZONE, alarm $DAY 07:00 = $TARGET" | tee -a "$R"

flow onboarding.yaml
flow rel-add.yaml -e WHEN="Visit embassy alarm $WORDS 7 am"
adb shell dumpsys alarm > "$OUT/alarm-1-saved.txt"
booked > "$OUT/booked-1.txt"
has "$TARGET"; check booked $? "$(wc -l < "$OUT/booked-1.txt") alarms held; want $TARGET"

# Background the app and make Android as hostile as stock allows.
adb shell input keyevent KEYCODE_HOME
sleep 2
adb shell am kill $PKG
adb shell am set-standby-bucket $PKG rare || true
adb shell dumpsys battery unplug
adb shell dumpsys deviceidle force-idle deep > "$OUT/idle.txt" 2>&1
sleep 20
has "$TARGET"; check idle $? "killed, deep Doze, rare bucket"
adb shell dumpsys deviceidle unforce > /dev/null
adb shell dumpsys battery reset

adb reboot
boot
adb root > /dev/null; sleep 3; adb wait-for-device
sleep 20
adb shell dumpsys alarm > "$OUT/alarm-3-reboot.txt"
has "$TARGET"; check reboot $? "after reboot without opening the app"

# Time zone: Tokyo, then back.
TOKYO=$(ms "$DAY" 07:00 Asia/Tokyo)
adb shell cmd alarm set-timezone Asia/Tokyo > "$OUT/tz.txt" 2>&1 \
  || adb shell service call alarm 3 s16 Asia/Tokyo >> "$OUT/tz.txt" 2>&1
sleep 15
adb shell dumpsys alarm > "$OUT/alarm-4-tokyo.txt"
booked > "$OUT/booked-4.txt"
has "$TOKYO"; check zone-away $? "want 07:00 Tokyo = $TOKYO, held: $(tr '\n' ' ' < "$OUT/booked-4.txt")"
adb shell cmd alarm set-timezone "$ZONE" >> "$OUT/tz.txt" 2>&1 \
  || adb shell service call alarm 3 s16 "$ZONE" >> "$OUT/tz.txt" 2>&1
sleep 15
has "$TARGET"; check zone-back $? "want $TARGET again"

# Jump the clock to 90 s before the alarm with the screen locked, then look for the ring.
adb shell input keyevent KEYCODE_SLEEP
sleep 3
JUMP=$(( (TARGET - 90000) / 1000 ))
adb shell cmd alarm set-time $((JUMP * 1000)) > "$OUT/time.txt" 2>&1 \
  || adb shell date "$(date -u -d "@$JUMP" +%m%d%H%M%Y.%S)" >> "$OUT/time.txt" 2>&1
adb shell date >> "$OUT/time.txt"
sleep 110
adb exec-out screencap -p > "$OUT/r5-ring.png"
adb shell dumpsys activity activities > "$OUT/ring-activities.txt"
adb shell dumpsys audio > "$OUT/ring-audio.txt"
adb shell dumpsys activity services $PKG > "$OUT/ring-services.txt"
grep -q "RingActivity" "$OUT/ring-activities.txt" && grep -qE "usage=USAGE_ALARM.*state:started|state:started.*usage=USAGE_ALARM" "$OUT/ring-audio.txt"
check rings $? "ring screen up and an alarm player started"

adb logcat -d > "$OUT/logcat.txt"
grep -E -A30 "FATAL EXCEPTION" "$OUT/logcat.txt" | head -200 > "$OUT/errors.txt" || true
echo; cat "$R"; echo "failed flows:"; cat "$OUT/failures.txt"
! grep -q '^FAIL' "$R"
