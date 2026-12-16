# Client session update: instructions for Claude Code

Written Dec 16, 2026 for the `homepage-trail` branch. The private client session page (`session/`) should match the homepage's new five-stop trail and include the needs check. Keep the current design, the Paper sketch upload, the step builder, the AI instructions, "Try it before you trust it", the plan email, the Time Audit Sheet logging and the password protection. This is mostly renaming, regrouping and a few new questions, not a rebuild.

**Before you start:** pull the latest `homepage-trail`. Do this after (or alongside) `HOMEPAGE-UPDATE.md`.

**When you're done:** show Stu a preview. Do not merge to `main` until he approves.

---

## 1. Steps: from 4 to the homepage's 5

Today: 01 Notice · 02 Choose · 03 Build · 04 Use the time
New: **01 Notice · 02 Wonder · 03 Sketch · 04 Field test · 05 Publish**

Move existing screens into the new steps. Nothing is deleted:

| New step | What goes there |
|---|---|
| 01 Notice | Current "Where does your week go?" task list, plus the new needs check (section 2) |
| 02 Wonder | Current "Here's where the time is" (choosing the task), plus the new Wonder prompts (section 3) |
| 03 Sketch | Current "Build: your task": what we're building, Paper sketch, key steps, what a person must check, the better workflow, templates, AI instructions |
| 04 Field test | Current "Try it before you trust it" checklist and "What worked, and what to change", now its own step (section 4) |
| 05 Publish | Current "Where should the time go?", "Next steps and prices" and "Send it to the client", plus the empowerment prompts (section 5) |

Update the header line to: *Notice where the time goes, choose what's worth solving, then sketch, test and publish your first tool together.* Keep the "about 20 minutes / 90-minute session" note.

---

## 2. Notice: add the needs check

After the task list, add a short "What would lighten your load?" card with:

1. What one task would you hand off tomorrow if you could? *(prefill from the facilitator's opening question if already answered)*
2. Do you pay for software that doesn't quite fit, or that people barely use? Which? *(short answer)*
3. What do you already use and have approved? Google · Microsoft · Canvas · an AI tool (which?) · other
4. What would you do with three hours back each week?

Facilitator note: *If they took the mini Time Audit on the homepage, start from their snapshot and answers in the Sheet.*

Save these answers in the session file, show them on the plan, and log them to the Time Audit Sheet in new columns.

---

## 3. Wonder: add two prompts

Keep the task chooser and its facilitator note. Under it add:

- *What do you notice about your students, or customers, that no tool shows you?*
- *Which of your favorite strategies should this tool carry?*

Facilitator note: *This is where their expertise goes into the tool. Write their words, not ours.*

---

## 4. Field test: make it guided

Make "Try it before you trust it" its own step titled **Field test**, with this intro:
*Try it in real work, with support. We test it together now, then check in after two weeks.*

Keep the three checkboxes and the "What worked, and what to change" box. Add:
- A field: **Check-in date** (default: two weeks from today). Show it on the plan and in the email.
- Facilitator note: *Agree on one real task they'll try this week, and when we'll check in.*
- One more checkbox: **Decided when and how we'll tell people AI helped** (students, families or customers). Show it on the plan.

---

## 5. Publish: empowerment focus

Keep "Where should the time go?" and the next steps, prices and send screens. Add one card before prices:

**Who else could use this?**
- Who on your team could use this tool next?
- What would you build next on your own?

Facilitator note: *The goal is that they can build the next one without me.*

The prices list already reads from `pricing.js`, so the new **Pilots** group (District pilot and Business team pilot) should appear on its own. Just confirm it does.

---

## 6. Privacy line

Replace the line under the AI instructions with:
*Nothing you type on this page is sent to an AI service. We build inside the tools your organization already approves. Test with made-up examples, and never enter student information here.*

---

## 7. Header and footer

- Update the header nav links to match the new homepage sections (How it works, Ways to work together, Why me, Contact). Check that each anchor still exists after the homepage update.
- Keep the footer line "Estimates, not promises: time saved is measured, never guaranteed."

---

## Checklist

- [ ] Five steps with the new names, existing screens moved, nothing lost
- [ ] Needs check saves to the session file, the plan and the Sheet
- [ ] Wonder prompts and Publish prompts show on the plan
- [ ] Field test has a check-in date that shows in the plan and email
- [ ] Pilots appear in next steps and prices
- [ ] Old session files still open (add defaults for the new fields)
- [ ] Password protection still works
- [ ] Checked on iPad width (Stu runs sessions on an iPad)
- [ ] Preview shared with Stu; nothing merged to `main`
