# RVA FGC

Vite, React, TypeScript, and Tailwind CSS starter for the RVA FGC landing page.

## Development

Install dependencies with `npm install`, then start the dev server with `npm run dev`.
Node.js 22 or newer is required.

Social links and first-timer guide text are defined in `src/data/site.ts`. Replace
the bracketed placeholders as details are confirmed.

## Home page photos

Put JPG, JPEG, PNG, or WebP photos in `src/assets/backgrounds`. The site picks
one randomly when it loads and keeps it until the next reload. A dark overlay
helps keep text readable. With no photos, the home page keeps its solid
background. Add the photos to Git and rebuild or deploy the site to publish them.

## Calendar

The Events view uses the public Google Calendar configured in `scripts/sync-calendar.mjs`.
`npm run dev` and `npm run build` download and expand the calendar first; the sync
requires an internet connection and fails rather than publishing an empty calendar
if the download fails. Run `npm run calendar:sync` to refresh a running dev server.
The generated `public/calendar.json` is not committed.

The Events page shows the next three events and a month-by-month calendar. The
calendar includes events within one year before and after the sync date, including
recurring events and exceptions. Visitors can subscribe to the public calendar
using Google Calendar or another calendar app. Times are displayed in Richmond's time zone.
Put HTTPS start.gg or parry.gg links in the event description to display them
on the site. Anyone can see the calendar information published on the site.

## Start.gg calendar imports

The deployment workflow finds upcoming start.gg tournaments within 100 miles of
Richmond and adds them to the Google Calendar before building the site.
`scripts/startgg.mjs` contains the game and series search terms. The search uses
matching games listed by start.gg, so games with unexpected names may need
another term, and it may include mixed-game tournaments.

Imports include a start.gg link. If the end time is missing or invalid, the
event lasts four hours and notes that the end time is estimated. Existing
calendar events with the same tournament link are not duplicated or changed.
Events created by the sync can be updated by it; changes to their title, time,
location, and description may be overwritten. Events that disappear from the
search are kept; upcoming ones are reported in the workflow log for review.
A manually removed imported event is skipped while Google Calendar retains its
deletion record.

The workflow needs the existing `startgg` secret and a
`GOOGLE_SERVICE_ACCOUNT_JSON` secret in the `github-pages` environment (or
repository-level Actions secrets). Enable the Google Calendar API in a Google
Cloud project, create a service account, share the existing club calendar with
its email using permission to make changes to events, and store its JSON key in
that GitHub secret. The service account's permission technically allows it to
change all events on the shared calendar, even though this sync only updates
events marked as its own. Never commit or share the key.

The generated `tournaments.json` is not committed or published. If either
sync fails, deployment fails and the previous site remains online. Google
Calendar's public feed may take time to reflect newly added or changed events.

## GitHub Pages

The included workflow builds and deploys on pushes to `main`, approximately hourly,
or manually through GitHub Actions. Create a GitHub repository, push this project,
and choose **GitHub Actions** under Settings > Pages > Build and deployment before
running it. The default branch must be `main` for automatic deployment. Scheduled
Actions can be delayed and are disabled after 60 days without activity in a public
repository. If a sync fails, the workflow fails and the previously deployed site
remains online with its last update time shown.

The logo, Events, Resources, and Community navigation open separate views. Their
URLs use `#top`, `#events`, `#resources`, and `#community`, respectively. Existing
`#socials` links open the Community view. Social links appear in the footer when
their URLs are configured. The Community results, leaderboard, and media sections
are placeholders; no standings or results API is connected yet.
