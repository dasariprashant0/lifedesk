# 0020. Region templates follow the phone's country

- Status: accepted
- Date: 2026-12-07
- Amends: [0017](0017-audience-beyond-india.md) (the "Templates" line)

## Context

ADR 0017 planned a region tag on packs. In practice a pack mixes universal and local templates: the tax pack holds a fixed deposit reminder that fits anywhere next to India's ITR and GST deadlines, and the vehicle pack holds insurance next to PUC and FASTag. Showing India-only templates to everyone made the app read as an Indian app, which the maintainer doesn't want. The maintainer also asked for local packs for about 25 countries rather than India alone.

## Decision

- A template may carry `regions`: a list of ISO 3166 country codes. Without it, the template is offered everywhere.
- The app offers a region template only when the phone's country (`expo-localization` `regionCode`) is in its list. If the country is unknown, only universal templates show.
- Filtering applies to the add picker, search, quick add and onboarding chips. Items already created from a template keep working whatever the phone's country, because `getTemplate` is not filtered.
- Country templates are named `<pack>.<cc>_<slug>` and every fixed date or interval in them must come from an official source, listed in `docs/research/region-packs-*.md`. Deadlines that move each year are user-entered dates with the usual date in the summary.
- English names are plain international English; a local official term (MOT, TÜV) is fine where that's what people there call it.

## Consequences

People in India see the same set as before. Everyone else sees a neutral set plus their own country's templates. There is no manual "show me another country" switch yet; add one as a setting if people who live in one country and own things in another ask for it. Remote template updates can add countries later without a build.
