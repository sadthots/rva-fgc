# RVA FGC

Vite, React, TypeScript, and Tailwind CSS starter for the RVA FGC landing page.

## Development

Install dependencies with `npm install`, then start the dev server with `npm run dev`.
Node.js 22 or newer is required.

Social links and resources are defined in `src/data/site.ts`. Replace the bracketed
placeholders as details are confirmed.

## Calendar

The Events view uses the public Google Calendar configured in `scripts/sync-calendar.mjs`.
`npm run dev` and `npm run build` download and expand the calendar first; the sync
requires an internet connection and fails rather than publishing an empty calendar
if the download fails. Run `npm run calendar:sync` to refresh a running dev server.
The generated `public/calendar.json` is not committed.

Events within one year before and after the sync date are included, including
recurring events and exceptions. Times are displayed in Richmond's time zone.
Put HTTPS start.gg or parry.gg links in the event description to display them
on the site. Anyone can see the calendar information published on the site.

## GitHub Pages

The included workflow builds and deploys on pushes to `main`, approximately hourly,
or manually through GitHub Actions. Create a GitHub repository, push this project,
and choose **GitHub Actions** under Settings > Pages > Build and deployment before
running it. The default branch must be `main` for automatic deployment. Scheduled
Actions can be delayed and are disabled after 60 days without activity in a public
repository. If a sync fails, the workflow fails and the previously deployed site
remains online with its last update time shown.

The logo, Events, Resources, and Socials navigation open separate views. Their
URLs use `#top`, `#events`, `#resources`, and `#socials`, respectively.
