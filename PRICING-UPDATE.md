# Pricing and vocabulary update — make the whole site match

Instructions for Claude Code. Stu approved this price list and its names on Dec 16, 2026. `pricing.js` already holds the new list. Your job is to make every other page, note and doc use the same names, the same ladder and the same numbers, so a client hears the same words on the homepage, in the client session and in the follow-up email.

## 0. Launch list (Dec 17, 2026) — this overrides the tables below

Stu hasn't made a sale yet. The site keeps the live names and groups but shows only these offers. Everything else is saved in `pricing.js` with `hidden: true` and released later by deleting that flag.

| Group | Shown now | Standard | Founding (20%) |
|---|---|---|---|
| Start here | Time Audit working session | $350 | $280 |
| Build Workshop | Half day / Full day / 90-min virtual | $1,400 / $2,500 / $600 | $1,120 / $2,000 / $480 |
| Done for You | Single | $1,500 | $1,200 |
| Grow | Ongoing support | $400/mo | $320/mo for six months |
| More options | Quick-start kit / Full training kit (add-ons) | $400 / $1,200 | $320 / $960 |

Hidden for now: Build & Coach, Each added school or team, Done for You · Team and Custom app, the homeschool family workshop, hourly. Kits are licensed to one grade, department or team; each added grade or school gets its own license.

Rules for the launch menu:
- **No large groups.** Every workshop is for one small team. Don't offer or quote a bigger group. More people means each team books its own session, or adds a licensed kit to teach it themselves. No "up to X people" on the workshops.
- Homeschool families come in through the Time Audit session like everyone else, one family at a time. The group homeschool workshop stays hidden: many families for one low price is the same problem the old pilot had.
- In the session, larger organizations are recommended a half-day workshop for one team plus a Full training kit, never a full day for everyone.
- Bigger work is one line, not a price: "Bigger project? Coaching for a team, several tools, or a custom app. Let's talk."
- Sessions are live and not recorded.
- Payment: half to book the date, half when the work is done.
- Founding 20% applies to the client's **first project (the largest item)**, plus the support founding rate. The session quote already does this; don't change it back.
- Never mention a hidden offer by name on a public page (no Build & Coach or Grow copy on the homepage until it's released). The session must never recommend a hidden item; `recFor()` and `listItems()` already filter them.
- Ongoing support sits in the price list under Grow and speaks for itself. Don't write upsell lines or sales prompts for it (no "Want me to keep it working?" and nothing like it) on the site, in the session or in emails. Stu finds them tacky.

## 1. The source of truth

- **`pricing.js` is the only place prices live.** Never type a price into a page. If a page needs a price, read it from `window.BO_PRICING` (the homepage and `session/` already do).
- **Don't change any price, cap or founding number** without Stu saying so. If something below looks wrong, ask him.
- Keep the item `id`s as they are (`session`, `half`, `full`, `virtual`, `pilot`, `grow`, `support`, `starter`, `team`, `app`, `family`, `quickkit`, `fullkit`, `hourly`). Saved client sessions store these ids, so renaming one breaks old sessions. Only the names and descriptions changed.

## 2. The ladder (use this order everywhere)

Two paths: **learn to build it**, or **have it built for you**.

| Step | Name to use | Standard | Founding (20%) | What it is |
|---|---|---|---|---|
| 1 | **Time Audit working session** | $350 | $280 | 90 minutes. Credited toward anything booked within 30 days. |
| 2 | **Build Workshop** (half day / full day / 90-min virtual) | $1,200 / $2,200 / $600 | $960 / $1,760 / $480 | Up to 30 people. Their team builds a tool and learns to build the next one. |
| 3 | **Build & Coach** · badge *Most time back per dollar* | $7,500 | $6,000 | Full-day Build Workshop + six weeks of coaching (weekly 60-min session plus feedback) for one team of up to 12 + a showcase. Extra team members $150 each. Teams under 8 start with a Build Workshop or Done for You · Single. |
| 4 | **Grow** · Each added school or team | $3,000 | none | After Build & Coach: half-day Build Workshop + three weeks of coaching for the next school or team. |
| 4 | **Ongoing support** | $400/mo | $320/mo for six months | Monthly office hours and updates. |
| — | **Done for You · Single** | $1,500 | $1,200 | One thing built for one job: a smart spreadsheet, template set, form, report, AI assistant with ready instructions, or a smoother process. |
| — | **Done for You · Team** | $3,500–5,000 | $2,800–4,000 | Up to three connected pieces (spreadsheet → report, form → dashboard, AI assistants for different roles). |
| — | **Done for You · Custom app** | from $6,000 | from $4,800 | A full app for one job people do every week. Scoped, then quoted. |
| — | More options | | | Homeschool family workshop ($95/family, 6 minimum), Quick-start kit, Full training kit, Anything else ($150/hr). |

Founding offer: **20% off the first project**, first 10 clients, through March 31, 2027. Grow and hourly work have no founding price.

Payment: **projects over $2,000 are half to book, half when the work is delivered.** Travel outside Cache Valley is added at cost.

## 3. Vocabulary — say this, not that

| Old wording (retire it) | Use instead |
|---|---|
| Pilot, Pilots, District pilot, pilot team, pilot price | **Build & Coach** (the offer) · "your first team" (the group) |
| Business team pilot | Gone. Businesses use Build Workshop, Build & Coach or Done for You. |
| Field test / field-test coaching (as an offer name) | **coaching** ("six weeks of coaching") |
| Workflow build · starter / team | **Done for You · Single / Team** |
| Custom app or tool | **Done for You · Custom app** |
| Staff training · half day / full day / 90-min virtual | **Build Workshop · half day / full day / 90-min virtual** |
| "Scale", "roll out" as a paid step | **Grow** ("each added school or team") |
| 30% founding discount | **20%** |
| "Workflows and custom tools" (as the whole Done for You offer) | "spreadsheets, templates, dashboards and apps" — Done for You covers more than workflows |

Rules of thumb:
- Write for **schools and businesses together**. Shared main sentence, then at most one short line for each audience ("Schools: …" / "Businesses: …"). Don't let a section read as district-only.
- "Build Workshop" = **their team builds** (they keep the skill). "Done for You" = **Stu builds** it and hands it over. Never blur the two.
- Keep "Build" (capital B) only in **Build Workshop** and **Build & Coach**.
- Plain words. No "pilot", "scale", "deploy", "solution".

## 4. Where to look

Search the whole repo for the old terms first (`grep -rni "pilot\|workflow build\|staff training\|30%\|field test\|field-test\|scale" --include=*.html --include=*.js --include=*.md .`), then check each spot below. Skip "Copilot" (the Microsoft product) and the `pilot` data field in `session/index.html` — that's a column name in the client sheet; don't rename it.

**Homepage (`index.html`)**
- "What I do" cards (01 Teach / 02 Build / 03 Empower): match the ladder. 01 → Build Workshop, 02 → Done for You (built for them, so "Build it for you"), 03 → Build & Coach, then Grow. Remove "Pilot, pick the best and roll it out".
- "Who it's for" notes (e.g. "Your district scales the best ones"): reword to the Grow idea without "scale".
- Services / ways-to-work-together text and any card titles: use the ladder names.
- Meta description and share preview text: no old terms.
- The price strip (`#ways`) and the price list (`#priceGroups`) already read from `pricing.js`. Confirm Grow shows **$3,000** and Build Workshop shows **from $960** founding / **from $1,200** standard.
- Founding box: should say 20%.

**Client session (`session/index.html`, `session/config.js`)**
- Stop 04 business subtitle "Pilot it with the team, check accuracy" → "Try it with the team, check accuracy".
- The next-steps checklist, totals, the plan PDF/text and the email text all read from `pricing.js`. Run a session as a School and as a Business, tick Build & Coach, Grow and Done for You · Single, and check that the names, prices, founding line, payment line and totals read correctly.
- Any facilitator notes or example ideas that say pilot, workflow build or staff training.

**Other pages:** portfolio, experiences, trail-walk, field-session, plan-the-year, number-birds, 404 — only fix offer names if they appear. Don't rewrite page content beyond that.

**Docs:** update `HOMEPAGE-UPDATE.md`, `SESSION-UPDATE.md` and `README.md` wherever they describe the old Pilots group or old names, so future instructions don't bring them back.

## 5. Check before you finish

- `grep` for every old term in section 3 returns nothing that a client would see.
- The homepage and session load with no console errors, on desktop and on a phone-width screen.
- Every price a client sees comes from `pricing.js`.
- Commit on the `homepage-trail` branch with a plain message, and tell Stu what changed in a short list.
