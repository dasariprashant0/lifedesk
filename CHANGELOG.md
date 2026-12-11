# Changelog

All notable changes to this project are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [semver](https://semver.org/).

## [Unreleased]

### Added
- Updates from GitHub: Today shows a new version with its notes, and Update installs it after Android asks. This is the only network request the app makes (ADR 0022).
- Signed releases on GitHub, built from tags (`.github/workflows/release.yml`).

### Fixed
- Reminders months ahead are booked with Android the day they are saved, instead of waiting for the background watchdog.
- Alarms return to home time after a trip to another time zone and back without opening the app.

## [1.1.0] - 2026-12-07

### Added
- Home screen widget with the next three things; it hides titles when app lock is on.
- Snooze on the ring screen offers 10 min, 1 hour or tomorrow 9 AM.
- Undo bar after a quick answer or a delete.
- Add to calendar: any dated item as an .ics file, with its repeat and a reminder the day before.
- Backup reminder on Today, and the last backup date on Backup and You.
- Bills without a fixed amount start from last time's payment.
- Show me an example on an empty Today.
- Templates for the phone's country: India-only templates show only on phones set to India, plus 58 templates for 25 other countries (ADR 0020).
- Fresh installs start in the phone's currency and number format.
- If the app's data file can't be opened, a recovery screen offers Try again, Save a copy of the file, and Start fresh (the old file is kept, not deleted), in English and Hindi.

### Fixed
- The planner books at most 400 alarms, soonest first, so a long list never hits Android's 500-alarm limit; an alarm the OS refuses no longer stops the rest from being booked.
- The ring screen no longer brings up the PIN pad on a locked phone, so Stop works without unlocking.
- A second Ring while the ring screen is open now shows the newer alarm, so its buttons act on the right one.
- Backup and history files stay readable until the app you shared them to has finished copying.
- Saving, answering and changing language can't get stuck on an alarm the OS refused; the error shows on Alarm check.
- The boot and time-change receiver ignores broadcasts that aren't from the system.
- After a time zone change, booked alarms move to the same local time in the new zone straight away, instead of ringing at the old home time until the app is next opened.
- Filter chips and the plan link have a 48dp touch area.
- A Ring no longer goes silent (vibration only) when the phone hands back an alarm tone the app can't open: it falls back to the system tone, then a tone bundled with the app. A ring with the alarm volume at zero raises it for the ring and puts it back after.
- The alarm screen is posted on its own high-importance channel instead of a silenced one, which some phones treated as low priority and showed no alarm screen for.
- Reminder health checks Xiaomi's "Show on lock screen" and background pop-up switches, links Vivo and iQOO to theirs, and flags an alarm volume of zero.

### Design
- The ringing screen follows the app's design: the midnight theme, Space Mono time, DM Mono text (Noto Sans Devanagari for Hindi), a lime Stop with outlined Snooze and Mark done, and a breathing "Ringing" dot.
- New bottom tabs with line icons and an accent marker, sitting above the phone's gesture or button bar instead of under it.

### Performance
- The Things list renders lazily, so hundreds of items scroll smoothly on low-end phones.

### Changed
- Release builds no longer request the internet or storage permissions. The app never goes online.
- Sample data and copy are neutral, not tied to one country.

## [1.0.0] - 2026-12-06

First public release candidate. Everything below under 1.0.0 is what ships.

### Added
- Backups can be locked with a passphrase (ADR 0019).
- Something added after its early reminders have passed gets one heads-up 15 minutes after saving.
- Privacy policy and terms (English and Hindi) at lifedesk.prashantdasari.com, store listing text and Play declarations in `store/`.

### Earlier work in 1.0.0

### Added
- Project docs: product spec, screen inventory, architecture, data model, templates, alarm reliability, design system, conventions, config, roadmap, release checklist, ADRs and open questions.
- `app.config.ts` with development, preview and production variants; `eas.json`; `.env.example`; `.nvmrc`; `.editorconfig`.
- Vendored Monoline React Native tokens.
- M0 foundation: npm workspaces (`apps/mobile`, `packages/{core,templates,db,alarms,ui}`), Prettier, layering lint rules, Vitest, i18n (English and Hindi) with a parity check, `@munshi/ui` theme provider and `Text`, DM Mono, Space Mono and Noto Sans Devanagari embedded at build time, four-tab shell (Today, Things, Money, You). CI runs `npm run check`.
- 37 more templates (47 in all) covering every v1 pack: dates, bills, documents, vehicle, home, home help, lent and borrowed, tax.
- Money tab: month totals (due, paid, owed to you, you owe), bills with due, overdue and paid states, home help salary after leaves and advances, delivery bills, lent and borrowed with a WhatsApp reminder carrying a UPI pay link.
- You tab: language, your name and UPI id for payment links, paid leaves per month, about.
- Bahi-khata app icon, adaptive and monochrome layers, splash mark, notification glyph, Play icon and feature graphic.
- Item detail: undo a mistaken answer from the history, pause and resume reminders, share details, notes on every item.
- Bills: paid a different amount. Loans: part payments, WhatsApp reminder from the item, a WhatsApp number on money lent.
- Home help: mark a missed day, salary paid, advance given.
- Salary plan: see and delete this month's expenses for each part.
- You: light, dark or phone look. Backup: export history as a CSV spreadsheet.
- Choose how often things repeat (medicine, refills, subscriptions, insurance, SIPs, servicing and more). New templates: repeating reminder, other bill, rent received, recurring deposit, GST return, PPF deposit, life certificate, festival.
- Bills: "paid part of it, still due". Salary: say whether a payment is for this month or last month.

- Reminders: choose how loud each item is (quiet, usual, ring like an alarm) and add an early heads-up.
- Reminders keep getting booked months ahead without opening the app; items follow the phone's time zone after travel; Today says when reminders didn't go off while the phone was off.
- Quick add understands "last day of the month", "mahine ki aakhri tareekh" and 29 February.
- Forms ask before leaving with unsaved changes; optional dates and choices can be cleared.
- App lock hides titles on the lock screen and blocks screenshots. A copy is kept before Delete everything or a restore, with a button to put it back.
- Salary plan follows your pay day. Big advances to home help come off the following months.
### Fixed
- WhatsApp reminders show your UPI id as text, since WhatsApp doesn't open UPI links. Switching currency warns that amounts aren't converted. Deleting a plan part says how many expenses drop out.
- Onboarding opens what you already added instead of adding a second; the sample link no longer adds copies; nag repeats keep their text; reminders first due late in the evening still repeat.
- Home help joining mid-month is paid pro rata; months before the start show nothing; a day marked twice counts once.
- Loans overdue for months keep their date and buttons; paying more than is owed is refused.
- A bill with no usual amount asks how much was paid. Advances are not offered for deliveries.
- WhatsApp links work for numbers with or without a country code.
- CSV opens cleanly in Excel (Hindi, ₹) and titles can't run as formulas.
- Saving twice by double tapping, editing resetting a schedule's start or time zone, renaming a person creating a duplicate, quick add naming things "Month".
- Today shows one overdue row per item; birthdays and festivals don't sit in Overdue.
- Alarms wiped by force stop or a phone cleaner are booked again on next open; a failed booking is no longer shown as booked; each snooze is separate; marking done or deleting stops a ring and its snooze.
- "Aaj raat 12 baje" lands tonight, not this morning. Undoing a renewal restores the old expiry date.
- Backups leave out deleted data. Bad or unknown settings are ignored instead of crashing; language is remembered; restore applies currency, look and language and shows an error if it fails.
- App lock turns itself off if the phone no longer has a screen lock, instead of locking you out.
- A borrower's UPI id and a lender's phone number now reach the pay and reminder links.

### Changed
- Renamed the app from Essential to Lifedesk (working name). Android only.

### Removed
- v0 prototype code (AsyncStorage alarms and expense log), web support and unused template files.

## [0.1.0] - 2026-12-02

### Added
- Prototype: alarms on a future date and a rupee expense log (AsyncStorage).
