# Homepage update: instructions for Claude Code

Written Dec 16, 2026 for the `homepage-trail` branch. This is a content update: keep the current design, topo look, photos, fonts and layout system. Change words and section order as described below, and only build the new pieces listed.

**Before you start:** pull the latest `homepage-trail` from GitHub. Two price commits were added from another session (see "Prices: already done").

**When you're done:** show Stu a preview. Do not merge to `main` or publish until he approves.

---

## Keep as is (Stu likes these)

- **Hero:** headline "The future is designing your own AI tools." with the current subhead and buttons. No changes.
- **The trail design:** the trail band, five stops, photos, Back / Next stop controls and the "You leave with" lines. Only the stop copy changes (below).
- **Number Birds:** the game, its card and "Play Number Birds →". No changes to the game.
- **Writing feedback demo:** the "One clear next step" try-it demo and the "Proof it works" revision card. No changes.
- **Prices system:** `pricing.js` stays the single source for the homepage and `session/`.
- **Pro-human section, "Why me", contact form and breathing overlay:** keep the design. Copy changes are below.

Never write the name "Write to the Summit" anywhere on the site. Call it the writing feedback tool.

---

## 1. Trail stop copy

Replace the text of each stop. Keep "Stop X of 5" and the "You leave with" label.

**01 Notice.**
We start with a Time Audit and a quick needs check: where your time goes, and what would lighten your load the most.
*You leave with:* A clear picture of your week, the tasks weighing on you, and the tools you pay for but barely use.

**02 Wonder.**
You know your students, or your customers, better than any software does. We ask what you notice that no tool shows you, and which of your favorite strategies a tool could carry for you.
*You leave with:* One idea worth building, grounded in your own expertise and data.

**03 Sketch.** (no change)
We design a tool or workflow together on paper first.
*You leave with:* A paper plan your team helped draw, before anything gets built.

**04 Field test.**
You try it in your real work with me beside you: regular check-ins, quick fixes and a simple way to see what's working.
*You leave with:* A tool that works, tested by the people who use it, and the confidence to adjust it yourself.

**05 Publish.** (no change)
We polish it, share it and empower others to use it and build their own.
*You leave with:* A finished tool, training, and the know-how to build the next one.

---

## 2. Section order

Reorder the homepage to:

1. Hero
2. How it works (trail)
3. What I do (Teach. Build. Empower.)
4. Who it's for
5. Things I've built (one combined section, see 3)
6. Mini Time Audit (new, see 4)
7. Ways to work together (prices)
8. Pro-human by design (new copy, see 6)
9. Why me (with the "Why Be Outside" story folded in, see 7)
10. Closing
11. Contact

---

## 3. Things I've built: one section

Today the tools appear three times ("Things I've built", "Try two of them", "Proof it works"). Combine them into one section titled **Things I've built**.

- Keep the "Try two of them" tabs (Number Birds and writing feedback) as the interactive part.
- Move the "Proof it works" story and revision card inside this section, under the writing feedback tab.
- Keep the small cards for the standards alignment workflow and Teacher Hive below the tabs. Keep the name "Teacher Hive" for now; Stu may rename it later.
- Leave room for one business example card. Don't invent one: Stu will add a real one later.
- On the Number Birds card, add this line only after Stu confirms: *Inspired by Joseph Kozlowski's family math night.*
- Check before keeping: "Aligned to the Utah Core" on Number Birds. Keep it only if the game maps to specific standards.

---

## 4. New: Mini Time Audit (+ needs check)

A short form on the homepage (about 2 minutes). It gives a small snapshot, not recommendations. The point is to start a conversation.

**Intro:** *Where does your week go? Answer 8 quick questions and get a snapshot.*

**Questions**

*Time*
1. Which take the most of your week? Pick up to 3: emails and messages · planning or prep · reports and data · grading or reviewing work · scheduling · paperwork · meetings · other
2. About how many hours a week go to those? 0–2 · 3–5 · 6–10 · 10+

*Needs*
3. What one task would you hand off tomorrow if you could? (short answer)
4. Do you pay for software that doesn't quite fit, or that people barely use? yes · not sure · no
5. What would you do with three hours back each week? (short answer)

*Starting point*
6. What do you already use? Google · Microsoft · Canvas · an AI tool · other
7. Is this for you, a team, or a whole school or company?
8. Name and email

**Under the form:** *For schools: please don't include any student information.*

**After submit, show:**
> **Your snapshot:** About **[X] hours a week** go to tasks a tool could help with. Your biggest opportunity: **[top area]**.
> Want to see what we'd build first? **Book 30 minutes to go over your answers →**

- [X] = the midpoint of the hours range they picked (0–2 → 1, 3–5 → 4, 6–10 → 8, 10+ → "10+").
- [top area] = their first choice in question 1.
- No other advice or recommendations on screen. Those are for the call.
- Send the answers to the same Google Sheet the Time Audit already uses (stu@beoutside.life account), with a column marking them as "mini audit".

---

## 5. Calls to action

- "Book a free 30-minute call" appears about seven times. Keep it in three places only: the hero, right after the trail ("No tech background needed."), and the closing. The mini audit's own "Book 30 minutes" button is the fourth and is fine.
- Remove the extra one in "Have a workflow that should run itself?" and the one in the "Why Be Outside" block.
- Keep "Book a free call →" in the top navigation.

---

## 6. Pro-human by design: new copy

Replace the current three-point section with this. Title and items:

**Pro-human by design. Private by default.**

- **People decide.** AI drafts and suggests. Teachers and leaders make every grade and every high-stakes decision, as Utah law requires.
- **Built inside your systems.** We build with what you already have: the Google, Microsoft, Canvas or AI tools your school, district or company already approves and manages. No new vendor to vet.
- **Your tools stay yours.** Tools live in your accounts, under your own IT. If I step away, nothing breaks and nothing leaves.
- **Student data never comes to Be Outside.** We design with sample or de-identified data. Real student information stays under your district's existing Utah Student Data Privacy Agreements and Utah Code 53E-9. Your tech team reviews the plan before anything reaches students.
- **Less screen time, not more.** We start with tools for teachers, so learning stays hands-on and outside.
- **Open about AI.** We help you decide when and how to tell students, families or customers that AI helped.

Under the list, add a small **"Plain answers for business owners"** block (three short lines):
- **What can the AI see?** Only what you choose to give it, inside the accounts you already use.
- **Does my data train the AI?** We use your tool's business settings and check this together before we start.
- **Who checks before anything goes out?** A person on your team, every time.

Keep the closing line: *Aligned with the values of Utah's Pro-Human AI Initiative.* (keep the existing link).

Under "Who it's for → Businesses", replace the list with these (based on what Anthropic heard from 1,000+ small business owners):
- Reports pulled from several systems into one weekly summary
- Call notes turned into proposals and quotes
- Payroll and scheduling prep
- Month-end numbers and reconciliation checks
- Client follow-ups and onboarding guides for new staff
- Social media posts drafted from work you already do

Under "Who it's for → Schools & districts", replace the USBE guidance line with:
*Your teachers build the tools. Your district scales the best ones, all inside the systems you already approve.*

---

## 7. Why me: fold in "Why Be Outside"

Remove the separate "Why Be Outside" section. **Keep** the "AI takes the busywork. You take the walk." line, but move it into its own short band right after the trail (see section 10). Add this short paragraph to "Why me", after the "I'm not a tech company…" line:

*Be Outside is named for what the hours are for: your students, your customers, each other, or simply outside. I spent years taking my classes outside to learn. Same idea, new work.*

Keep the credentials list as is.

---

## 8. Closing

Use the closing from section 10 (the summer vacation line is retired):

> **Don't wait for summer vacation.**
> The tools you build give you time back every week, to teach better, lead better and take care of yourself.
> [Book a free 30-minute call →]

Remove the longer "Don't wait for summer vacation to feel like yourself again…" line from the old "Why Be Outside" block.

---

## 10. Taglines and seasonal photos

**Stu retired "Don't wait for summer vacation" (Dec 16).** Remove it from the whole site: homepage, `session/`, header/brand area, footer, page `<title>` and meta/share descriptions, and the breathing overlay if it appears there. The keynote listed in prices is the only exception until Stu renames it; leave its title alone.

**Taglines now:**
- **Main tagline: AI takes the busywork. You take the walk.** Use it wherever the old line was in the header/brand area and footer, in the page `<title>`/meta description, and as a short full-width band right after the trail with a seasonal photo behind it.
- **Support line: Work smarter, not harder, and not alone.** One line under the "What I do" heading (Teach. Build. Empower.).
- **Closing** (replaces section 8's headline):
  > **The time is already in your week.**
  > You shouldn't have to work through your vacations to catch up. The tools you build give you time back every week, to teach better, lead better and take care of yourself.
  > [Book a free 30-minute call →]

**Seasonal photos:**
- Group site photos into sets: winter (Dec–Feb), spring (Mar–May), summer (Jun–Aug), fall (Sep–Nov).
- On page load, pick the set for the current month and swap the hero, the photo band and the trail stop photos. If a season has no photo for a spot, use the best year-round photo.
- **The Field test stop must always show a trail photo**, in every season. Only use trail photos for that spot in `seasons.js`; if a season has no trail photo, use the best year-round trail photo.
- Keep the share/social image and the search data image fixed all year.
- Make it easy for Stu to add photos later: one list (e.g. `seasons.js`) with each spot and its photo per season.

## 9. Contact form

Cut "I'm interested in…" to five options:

- A free 30-minute call
- School or district
- Business team
- Build a tool for us
- Retreat or keynote

Keep the existing values that `session/` or the Sheet rely on where possible. If a removed option is referenced in code, map it to the closest new one.

---

## Prices: already done (don't redo)

These are already committed on `homepage-trail`:

- A new **Pilots** card on the prices row ("Start with one team, then grow. For school districts and business teams."). The row is now 5 cards (`.ways` grid set to 5 columns).
- **District pilot:** $7,500, founding $5,250. A full-day Build workshop for a pilot team, six weeks of guided field-test coaching, and a showcase where the district picks the tools worth scaling. Built inside the district's approved systems; student data never leaves them.
- **Business team pilot:** $2,750, founding $1,925. A Time Audit session, one workflow built for the team, and a half-day training.

Just confirm both show correctly on the homepage and in `session/`.

---

## Checklist before showing Stu

- [ ] Pulled latest `homepage-trail` first
- [ ] Trail copy updated (Notice, Wonder, Field test)
- [ ] Sections reordered; tools combined into one "Things I've built"
- [ ] Mini Time Audit works, shows only the snapshot, and logs to the Sheet
- [ ] Call buttons cut to hero, after trail, closing (+ mini audit)
- [ ] New pro-human and privacy copy in place
- [ ] "Why Be Outside" folded into "Why me"
- [ ] Contact form has five options
- [ ] No "Write to the Summit" anywhere
- [ ] Checked on phone width and desktop
- [ ] Preview shared with Stu; nothing merged to `main`
