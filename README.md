# buildAbridge

Accounting, finance and business student events across Canada, linked to the companies, universities, associations and student clubs that host them.

## Files

| File | What it holds |
| --- | --- |
| `events.js` | The event list. The comment at the top explains each field |
| `companies.js`, `universities.js`, `organizations.js` | The directory, one line per profile |
| `event-sources.js` | Official pages to check for events, and how each can be read |
| `programs.js` | Co-op and internship programs. The comment at the top explains each field |
| `weekly-email.js` | Writes the Monday summary email. Run by `.github/workflows/weekly-email.yml` |
| `directory.js` | Links events to profiles, and works out topics and who can attend |
| `app.js`, `styles.css`, `index.html` | The site |
| `sw.js`, `manifest.json`, `icon.svg` | Installing on a phone, and offline use where the browser allows it |
| `sitemap.xml` | Tells search engines which page to list |
| `check-programs.js` | Finds mistakes in the co-op and internship list: `node check-programs.js programs.js` |
| `check-events.js` | Finds mistakes and duplicates: `node check-events.js events.js` |

## Rules for the data

- Only add an event with a confirmed date on an official page. Never fill gaps with a guess: leave the field out and the site says it is not stated.
- Leave out `open` unless the host says who can attend.
- For a cancelled event, start the title with `CANCELLED: ` and keep the same `id`, so people who saved it are told.
- Never change an `id` once it is published.
- Do not work around sites that refuse automated reading. They are marked `blocked` in `event-sources.js` and need a person.
- Do not publish names or contact details of individual people.

## Publishing

GitHub Pages serves the `main` branch. Upload changed files with **Add file > Upload files**, commit, and the site updates in about a minute.

Saved events, alerts and settings stay in each visitor's own browser. There are no accounts and no server.

buildAbridge is independent and is not affiliated with or endorsed by any company, university or organization it lists. The directory is not complete. Always confirm details on the host's page.
