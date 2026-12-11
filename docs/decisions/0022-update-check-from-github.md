# 0022. The app checks GitHub for new releases

- Status: accepted
- Date: 2026-12-11
- Amends: [0003](0003-local-first-sqlite.md), [0013](0013-privacy-and-telemetry.md)

## Context

Lifedesk is distributed as a signed APK on GitHub Releases; Google Play is on hold because a new personal developer account needs 12 testers for 14 days before it can publish. A sideloaded app gets no store updates, and people rarely come back to a releases page. Until now release builds had no internet permission at all.

## Decision

- Builds published by `.github/workflows/release.yml` carry their tag (`extra.releaseTag`). On open and when the app comes back to the front, at most every six hours, they fetch `https://api.github.com/repos/dasariprashant0/lifedesk/releases`. The request is anonymous and carries nothing about the user or their data.
- `pickUpdate` in `@munshi/core` offers the newest release with a `lifedesk.apk` asset hosted on github.com that is newer than the installed tag. Stable builds see only stable releases; preview builds see both. Later skips that version; a newer one is offered again.
- Today shows the version and its release notes with Update and Later. Update downloads the APK to the cache and opens Android's installer, which asks the user to confirm. Android refuses an APK signed with any other key, so a tampered file can't replace the app.
- The app gains `INTERNET` and `REQUEST_INSTALL_PACKAGES`. Nothing else uses the network. Builds without a tag (development, CI previews, emulator tours) never check.

## Consequences

- "The app never goes online" is no longer true. README, privacy policy and the Play data safety notes say exactly what the one request is.
- If Lifedesk moves to Play, Play builds must ship without the check and without `REQUEST_INSTALL_PACKAGES`, which Play restricts.
- Losing the release key means installed apps can't take updates. The key and its password are backed up outside the repo.
