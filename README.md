# RVA FGC

Vite, React, TypeScript, and Tailwind CSS starter for the RVA FGC landing page.

## Development

Install dependencies with `npm install`, then start the dev server with `npm run dev`.
Node.js 22 or newer is required.

Social links and first-timer guide text are defined in `src/data/site.ts`. Replace
the bracketed placeholders as details are confirmed.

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

## Nearby tournaments

The Events page also lists upcoming start.gg tournaments within 100 miles of
Richmond. `scripts/startgg.mjs` contains the game and series search terms. The
search uses matching games listed by start.gg, so games with unexpected names
may need another term, and it may include mixed-game tournaments.

The GitHub Pages build reads the `startgg` secret from the `github-pages`
environment (or repository-level Actions secrets) and runs
`scripts/sync-startgg.mjs`. It publishes tournament information, never the API
token, in `public/tournaments.json`. This generated file is not committed.
If the sync fails, the deployment fails and the last deployed site stays online.
Locally, the nearby section shows an error until a sync has created this file.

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
