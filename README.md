# Lifedesk

[![CI](https://github.com/dasariprashant0/lifedesk/actions/workflows/ci.yml/badge.svg)](https://github.com/dasariprashant0/lifedesk/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Reminders for things that are months away, built for Android phones whose battery savers kill ordinary reminders. Renewals, bills, birthdays, medicines, money lent to a friend, and alarms on any date: Lifedesk books each one with Android the day you save it and shows you whether your phone will let it ring. Everything stays on your phone. No account, no ads, no network access.

## Download

[**Download the latest APK**](https://github.com/dasariprashant0/lifedesk/releases/latest/download/lifedesk.apk) (Android 7 or later). Every release is on the [releases page](https://github.com/dasariprashant0/lifedesk/releases).

Lifedesk is not on Google Play yet. To install, open the APK on your phone and allow your browser or file manager to install apps when Android asks. New versions install over the old one and keep your data. The app never goes online, so it can't tell you about updates: watch this repository's releases (Watch, Custom, Releases) to hear about them.

After installing, open You, then Reminder health, and tap "Test ring in 10 seconds" with the phone locked. If it doesn't ring, the screen lists the switches your phone needs.

## What it does

- **Four alert levels** per reminder: Quiet, Notify, Nag (repeats until done) and Ring (full-screen alarm through silent mode, with snooze for 10 minutes, an hour or until tomorrow morning).
- **Templates** for bills and subscriptions, documents and renewals, vehicles, home and warranties, household help, money lent, and health. Type a sentence like "car insurance renews 14 Mar 2027 for 12000" and it fills in the rest.
- **Money tied to what's due**: mark bills paid, see the month, split your salary into parts before it starts.
- **Reliability you can see**: a health screen with your phone maker's battery steps, a test ring, and automatic re-booking after reboots, updates and time zone changes.
- **Home-screen widget**, undo, add to calendar, English and Hindi, dark mode, app lock, and passphrase-locked backups.

How each release is tested: every push runs the unit tests, a launch test, a UI tour of every screen on an Android 14 emulator, and a [reliability run](scripts/reliability.sh) that kills the app, forces deep sleep, reboots, changes the time zone and jumps the clock to check that a reminder two months away still rings over the lock screen.

## Getting started

You need Node.js 22 (see `.nvmrc`) and an Android phone or emulator. Alarms need native code, so the app runs in a development build, not Expo Go.

```bash
git clone https://github.com/dasariprashant0/lifedesk.git
cd lifedesk
npm ci
npm run check                   # format, typecheck, lint, i18n parity, tests
cd apps/mobile
npx expo run:android            # builds and installs a development build (needs Android Studio)
```

Without Android Studio, build in the cloud from `apps/mobile`: `npx eas-cli@latest build --profile development --platform android`, install the APK, then `npm start`.

Before you rely on any alarm, set one two minutes ahead, lock the phone and check that it fires. Some manufacturers' battery savers (HyperOS, Funtouch/OriginOS, ColorOS) delay or kill reminders; the app will guide you through their settings.

## Docs

|                                               |                                            |
| --------------------------------------------- | ------------------------------------------ |
| [Product spec](docs/product/spec.md)          | What and why                               |
| [Screens](docs/product/screens.md)            | All 28 designed screens                    |
| [Architecture](docs/architecture/overview.md) | Local-first, packages, scheduling pipeline |
| [Data model](docs/architecture/data-model.md) | Tables and rules                           |
| [Alarms](docs/architecture/alarms.md)         | Reliability spec and test matrix           |
| [Roadmap](docs/roadmap.md)                    | Milestones                                 |
| [Decisions](docs/decisions/README.md)         | ADRs                                       |

Coding agents: start with [AGENTS.md](AGENTS.md).

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first and follow the [Code of Conduct](CODE_OF_CONDUCT.md). To report a security problem, see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
