# Pooja & Prateek • Royal Palace

Static mobile invitation. Serve this directory with `python -m http.server 8080`. No runtime dependencies, analytics, accounts or external fonts. Generated miniature paintings are artistic stand-ins. The melody is synthesized locally on interaction. Font licences accompany the three WOFF2 files.

## Editing

Edit wedding.js. Supply an English string or an English and Hindi pair for each translated field. Families are ordered lists of names. Select only approved ceremonies by editing the matching event after the object definition. Set confirmed, start, venue and maps together. Use ISO 8601 times with +05:30 and Google Maps links. An optional end sets the calendar duration. Use local paths for approved artwork and PDF. Only publish contact details with permission. Both the repository and guest site are public.

## Checks and release

Run `node check.cjs` during preview. After approval set preview to false and run `node check.cjs --release`. Confirm spellings, wording, music, all links and the shared image with both families. Test on real phones in WhatsApp before circulating. Print to PDF after approval for an offline copy.

Run smoke.py from this directory with Python Playwright and Chromium installed. Set CHROME to override the browser executable. Fixture data is injected into a single test page only.

Publish the static site to the existing Vercel project pooja-prateek-wedding. GitHub and Vercel are currently updated separately. Keep the previous deployment in Vercel for instant rollback. Revert the matching commit on main before the next release. Update the absolute Open Graph URLs in index.html if changing domains.

## Rang Mahal
Visit /rangmahal/ for the second invitation. Both pages load wedding.js. Royal Palace uses royal.js and motion.js. Rang Mahal uses app.js. Theme artwork stays separate. The four sample ceremony cards only appear in preview with an empty confirmed schedule. Set invocation to an empty string to hide the prayer. Review both translations with the families. The square, status and share JPEGs are preview stationery and should be regenerated with final details. Run rm_test.py alongside smoke.py. Deploy the root directory with vercel.json and both sets of static assets.

## Rajwada
rajwada/ is the final invitation, a self-contained static site. Deploy it as its own Vercel project with the root directory set to `rajwada` and no build step. Names, dates, functions and the venue are in the `window.__RJ` block of rajwada/index.html. Images, fonts and the song are in rajwada/a/.
