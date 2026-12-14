# Google Play store kit

Everything the Play Console asks for, ready to paste. Copy is kept here so it is reviewed in PRs like code.

| File                                                           | Play Console page                                                                                      |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [listing-en.md](listing-en.md), [listing-hi.md](listing-hi.md) | Grow → Store presence → Main store listing (add Hindi as a translation)                                |
| [data-safety.md](data-safety.md)                               | Policy → App content → Data safety                                                                     |
| [declarations.md](declarations.md)                             | Policy → App content: permissions, foreground service, content rating, audience, ads, news, government |
| [screenshots/](screenshots/)                                   | Main store listing → Phone screenshots                                                                 |

Graphics: `apps/mobile/assets/store/play-icon-512.png` (app icon) and `apps/mobile/assets/store/feature-graphic.png` (1024 × 500).

Privacy policy URL: https://lifedesk.prashantdasari.com/privacy (source: `site/src/content/legal/privacy.en.md`, served by the `lifedesk-site` Cloudflare Worker; deploy with `npm run deploy` in `site/`).
