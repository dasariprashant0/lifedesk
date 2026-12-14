# Data safety form

Answers for Policy → App content → Data safety, for v1.0.0. Re-check them whenever a release adds a network call, an SDK or a permission (AGENTS.md rule 9 already needs an ADR for that).

Why the answers are what they are: The build on GitHub Releases asks GitHub for newer versions and downloads them on request (ADR 0022); a Play build must ship without that. Lifedesk includes no analytics, crash reporting or ads SDK. Play counts data as "collected" only when it is sent off the device by the app. Processing on the phone, and transfers the user starts through Android's share sheet (backup file, CSV, WhatsApp or UPI links), are not collection or sharing under Play's definitions.

| Question                                                              | Answer                                               |
| --------------------------------------------------------------------- | ---------------------------------------------------- |
| Does your app collect or share any of the required user data types?   | **No**                                               |
| Is all of the user data collected by your app encrypted in transit?   | Not asked once the answer above is No                |
| Do you provide a way for users to request that their data is deleted? | Not asked; in-app "Delete all my data" exists anyway |

The listing then reads "No data collected" and "No data shared with third parties".

Check before answering: `grep -rn "fetch(\|XMLHttpRequest\|WebSocket" apps packages --include=*.ts --include=*.tsx` should find nothing outside tests, and `apps/mobile/package.json` should have no analytics, crash or ads package.

## If something changes

- Opt-in crash reports (ADR 0013): "Crash logs" and "Diagnostics", collected, optional, not shared, encrypted in transit, processed ephemerally where possible.
- Family sharing (v1.1): every synced field becomes collected (personal info: name; financial info: other; app activity), with a deletion URL.
