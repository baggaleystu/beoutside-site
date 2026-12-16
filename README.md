# beoutside.life

The website for Be Outside LLC. Netlify publishes the `main` branch to beoutside.life. Each production deploy uses Netlify credits, so changes are batched on the `field-walk` branch and merged into `main` together.

## Public pages

- `index.html`: the homepage (text, styles and a little script). Shared styles are in `css/site.css`.
- `meet/`: Before we meet, the short form clients fill in before the first session (needs assessment and their week). It sends to the Sheet and emails Stu a link that opens the session with their answers.
- `js/send.js`: the Sheet address used by the Mini Time Audit, Before we meet and the session.
- `pricing.js`: every price, used by the homepage Pricing section and the client session. Edit prices and the founding client offer here. Update `founding.spotsLeft` by hand as founding clients sign.
- `404.html`: the page shown for a broken link.
- `images/`: photos. Pages use the `.webp` copies. The `.jpg` copies are kept for share previews (`og:image`).
- `favicon.*`, `apple-touch-icon.png`, `icon-*.png`, `site.webmanifest`: the leaf icon. Its source is `favicon.svg`.
- `brand/`: the one-line logo (light and dark SVG), logo PNGs for email, and `letterhead.png`, the logo-and-contour-lines header used on the client plan, its PDF and the client email.
- `video/`: the homepage loops (trail hero, aster band) with still posters.
- `images/be-outside-email-card.gif`: the animated email signature card. In Gmail, insert it by URL (https://beoutside.life/images/be-outside-email-card.gif) and link it to https://beoutside.life.

The contact form uses Netlify Forms. Submissions appear in Netlify under **Forms**. Email alerts are set under **Forms → Form notifications**.

## Unlisted pages

These open from a direct link (job applications and the like), but nothing public links to them and search engines are told to skip them (`noindex` on the page and in `netlify.toml`):

- `portfolio/`: learning design portfolio. Shared photos come from `/images/`; `portfolio/img/` holds the portfolio's own screenshots.
- `experiences/`: outdoor experiences.
- `trail-walk/`: the free Trail Walk film, lessons and PDFs in `trail-walk/downloads/`.
- `number-birds/`: Number Birds, a K–4 bird math game in one self-contained page. Progress saves in each player's browser.

## Client session (private)

- `session/`: Stu's facilitated Time Audit session at beoutside.life/session/. It sits behind a password, enforced by `netlify/edge-functions/session-auth.js` using the `SESSION_LOGIN` environment variable in Netlify (name:password). The same function serves `session/key.js` from `SESSION_MAIL_KEY`, which lets the session email a client their plan.
- `session/config.js`: scoring, the three settings (business, school, homeschool), example tasks, kinds of work, team sizes and the Sheet address.
- `session/sheet/`: the Google Apps Script that receives sessions, saves them to the Sheet and sends the client email. Setup steps are in `session/sheet/SETUP.md`.

Old links to `/time-audit/` and `/field-walk/` go to the homepage contact form. `/session/classic/` goes to `/session/`.

## Build

`netlify.toml` runs `node scripts/make-headers.js`. It hides `/session/` if `SESSION_LOGIN` isn't set, and removes any stale `session/key.js` file. There is no other build step.
