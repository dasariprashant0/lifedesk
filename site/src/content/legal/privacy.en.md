---
title: 'Privacy policy'
description: 'How Lifedesk handles your data: it stays on your phone.'
effective: 'Effective 6 December 2026 · Applies to the Lifedesk Android app (package com.prashantdasari.munshi)'
---

## The short version

Lifedesk has no account, no server, no analytics, no advertising and no tracking. What you enter is stored only on your phone. We, the developers, never receive it and cannot see it.

## Who we are

Lifedesk is an open-source app published by Prashant Dasari (the "developer", "we"). The source code is public at [github.com/dasariprashant0/lifedesk](https://github.com/dasariprashant0/lifedesk), so anyone can check what this policy says.

## What the app stores, and where

Things you add (titles, dates, amounts, notes, people's names, phone numbers and payment ids you type in), the payments and attendance you mark, and your settings are kept in a database inside the app's private storage on your phone. Other apps cannot read it.

## When data leaves your phone

Only when you do something that sends it, or when Android does so under your own settings:

- **Backups and spreadsheets you share.** "Back up now" and "Export history" create a file and open Android's share sheet. The file goes wherever you choose (Files, Google Drive, WhatsApp and so on), under that service's own policy. You can lock a backup with a passphrase; a locked file can't be opened without it, and we can't recover it.
- **Android's own backup.** If backup is on in your phone's settings, Android copies app data to your Google account. Google encrypts it, and on Android 9 and later it is protected by your screen lock. You can turn this off in Android Settings.
- **Links you tap.** Reminders to someone who owes you money open WhatsApp or a payment app with a message you can see and edit before sending.

Lifedesk makes one kind of network request: when you open it, at most every six hours, it asks GitHub (github.com) whether a newer version has been published, and downloads it only if you tap Update. That request contains nothing about you or what you store; GitHub sees your IP address, as with any website, under its own privacy policy.

## Permissions

| Permission                                                    | Why                                                                                               |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Notifications                                                 | To show your reminders.                                                                           |
| Alarms and reminders (exact alarms)                           | So a reminder fires at the minute you set, even months ahead.                                     |
| Full-screen alerts                                            | So an item you set to ring can show over the lock screen, like an alarm clock.                    |
| Run at start-up                                               | To book your reminders again after the phone restarts or the time zone changes.                   |
| Foreground service, wake lock, vibrate, Do Not Disturb access | To keep a ringing reminder going until you stop it, and to let it sound when you allow that.      |
| Fingerprint or face                                           | Only if you turn on App lock. The check happens in Android; Lifedesk never sees your fingerprint. |
| Internet                                                      | Only to ask GitHub whether a newer version is out, and to download it when you tap Update.        |
| Install apps                                                  | To open Android's installer for an update you chose. Android asks you to confirm every time.      |

## Your choices and rights

- **See and export:** everything is visible in the app; "Back up now" gives you a complete copy, and "Export history" a spreadsheet.
- **Correct:** edit any item at any time.
- **Delete:** You → Backup and restore → "Delete all my data" removes everything and cancels its alarms. Uninstalling the app also deletes it from the phone. Copies you shared elsewhere, and Android's backup in your Google account, are under your control there.

Because we hold no personal data, there is nothing for us to export or delete on our side.

## Children

Lifedesk is meant for adults managing a household and is not directed at children under 18.

## Security

Data is protected by Android's app sandbox. App lock adds a fingerprint or PIN check, hides reminder text on the lock screen and blocks screenshots. Locked backups use AES-256-GCM with a key derived from your passphrase (scrypt).

## Changes

If a future version adds anything that sends data off the phone (for example, optional family sharing or crash reports), it will be off until you turn it on, and this policy will be updated first, with the date above changed. The history of this page is public in the source repository.

## Contact

Questions or requests: [open an issue on GitHub](https://github.com/dasariprashant0/lifedesk/issues), or use the support email shown on the app's Google Play page.
