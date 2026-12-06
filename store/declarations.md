# Play Console declarations

Re-read Play's current policy text before submitting; these policies change. Last checked against the policies as known on 6 Dec 2026.

## Exact alarm permission (`USE_EXACT_ALARM`)

Play allows `USE_EXACT_ALARM` only for apps whose core function is an alarm clock or a calendar. Lifedesk's core function is alarms and reminders the user sets for specific dates and times, months ahead.

Declaration text:

> Lifedesk is an alarm and reminder app. Its core function is user-set alarms for specific future dates and times (for example a flight at 06:00 on 20 March, a passport renewal, a bill due on the 5th). Each alarm must fire at the exact minute the user chose, including when the phone is idle, so the app books exact alarms through AlarmManager (setAlarmClock for alarms that ring). Users choose per item whether it rings like an alarm clock or shows a notification.

**If Play rejects it:** switch to `SCHEDULE_EXACT_ALARM` for all API levels (remove `USE_EXACT_ALARM` and the `maxSdkVersion` in `packages/alarms/android/src/main/AndroidManifest.xml`). The Alarm check already shows the "Alarms and reminders" switch and how to turn it on, so onboarding works either way.

## Full-screen intent (`USE_FULL_SCREEN_INTENT`)

From Android 14 Play grants this by default only to alarm and calling apps. Declaration: **Alarm clock**.

> Items the user sets to "Ring" show a full-screen alarm over the lock screen with Stop and Snooze, like the phone's alarm clock. Nothing else uses full-screen intents.

If not granted, the ring still plays as a high-priority notification; the Alarm check shows the switch.

## Foreground service (`FOREGROUND_SERVICE_SYSTEM_EXEMPTED`)

Type: **systemExempted**, used by `RingService` while an alarm is ringing. Android allows this type for apps holding the exact alarm permission that use a foreground service to keep an alarm going.

> While an alarm the user set is ringing, a foreground service plays the sound and vibration until the user taps Stop or Snooze, or the ring times out. It starts only when an alarm fires and stops as soon as it is answered.

Play asks for a short video: set a "Ring" item two minutes out, lock the phone, film it ringing over the lock screen and being stopped.

## Other App content pages

| Page                  | Answer                                                                                                                                                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Privacy policy        | https://lifedesk.prashantdasari.com/privacy.html                                                                                                                                                                                |
| App access            | All functionality is available without special access (no login)                                                                                                                                                                |
| Ads                   | No, the app contains no ads                                                                                                                                                                                                     |
| Content rating (IARC) | Category: Utility, productivity, communication or other. No to every content question. User-to-user communication: No (WhatsApp messages leave the app). Expected rating: Everyone / 3+                                         |
| Target audience       | 18 and over only                                                                                                                                                                                                                |
| News app              | No                                                                                                                                                                                                                              |
| Government app        | No                                                                                                                                                                                                                              |
| Financial features    | "My app doesn't provide any financial features" does **not** fit: choose Money management and budgeting (personal record keeping). No loans, payments processing, crypto or trading. UPI links only open the user's own UPI app |
| Health apps           | Medication reminders exist as one template: choose "Medication and treatment management" if asked; no health data leaves the phone                                                                                              |
| Data safety           | See [data-safety.md](data-safety.md)                                                                                                                                                                                            |
| Account deletion      | Not applicable: there are no accounts                                                                                                                                                                                           |
