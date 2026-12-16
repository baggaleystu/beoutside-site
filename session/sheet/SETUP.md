# Connect the client session to your Google Sheet

This takes about 5 minutes and you only do it once. When it's done, every
session you save or send at beoutside.life/session/ shows up in your Sheet,
and **Send to client** can email the plan.

## 1. Make the Sheet

1. In Google Drive, choose **New → Google Sheets**.
2. Name it something like **Be Outside Time Audit responses**.

## 2. Add the script

1. In the Sheet, choose **Extensions → Apps Script**.
2. Delete the few lines that are already there.
3. Open `session/sheet/Code.gs` from this folder, copy all of it, and paste it in.
4. Click the save icon. If it asks for a project name, use **Time Audit receiver**.

## 3. Create the tabs (and give permission)

1. In the bar at the top, pick **setup** from the function list, then click **Run**.
2. Google asks for permission. Click **Review permissions** and choose your account.
3. You'll see "Google hasn't verified this app." That's expected, because it's
   your own script. Click **Advanced**, then **Go to Time Audit receiver**, then **Allow**.
4. Go back to the Sheet. It now has five tabs: **Summary**, **Insights**,
   **Participants**, **Tasks** and **Designs**. Until the first session is
   saved, **Summary** says "Waiting for the first response."
5. To let the session email clients, run **setupEmail** once and allow the
   new permissions. It creates the email key; put the same key in Netlify as
   `SESSION_MAIL_KEY`. Don't run **rotateEmailKey** unless the key leaks,
   because it makes the key in Netlify stop working.

## 4. Turn it on

1. Back in Apps Script, click **Deploy → New deployment**.
2. Click the gear next to "Select type" and choose **Web app**.
3. Set **Execute as: Me** and **Who has access: Anyone**.
4. Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).

"Anyone" only means anyone can *send* an audit to the Sheet. Nobody can read
the Sheet through that address. Opening it in a browser just shows
"The Be Outside Time Audit is connected to this Sheet."

## 5. Put the address in the tool

In `session/config.js`, paste the address between the quotes:

```js
sendTo: {
  url: "https://script.google.com/macros/s/…/exec",
```

Saving and sending work once that address is saved and the site is updated.

## Test it

Log in at beoutside.life/session/, add one task, build it, and on the last
step press **Save without sending** (or send the plan to yourself). Rows
should appear in **Participants**, **Tasks** and **Designs** within a few
seconds, and a sketch, if you drew one, in the Drive folder
**Be Outside sketches**. Delete the test rows afterward.

## Using the Sheet

- **Summary** totals every organization and lists the biggest time drains.
- **Insights** groups the work by kind, setting, mistake cost and team size,
  shows where the time hides in workflows, and lists check-ins coming due.
- **Participants** has one row per client, **Tasks** one row per task, and
  **Designs** one row per tool or workflow you built together.
- Use **Data → Create a filter** to look at one organization, and
  **Insert → Chart** to chart a table.
- Saving again from the same device replaces that client's earlier rows,
  so nothing is counted twice.

## Links that pick the setting

Add `?for=` to open the session with a setting already chosen:

```
https://beoutside.life/session/?for=business
https://beoutside.life/session/?for=school
https://beoutside.life/session/?for=homeschool
```

## If you change the script later

Paste the new code, save, run **setup** again (your responses are kept),
then **Deploy → Manage deployments**, click the
pencil, set **Version: New version**, and **Deploy**. The address stays the
same, so the session doesn't need changing.

## Update for the homepage Mini Time Audit (Dec 2026)

The homepage now has a short Mini Time Audit that sends to this same Sheet.
Each one lands in **Participants** with `source` set to **mini audit** and
its answers in the new columns at the end (`top_areas`, `hours_range`,
`hand_off`, `unused_software`, `already_uses`). Full sessions show
**time audit** in that column.

Full sessions also fill `hand_off`, `unused_software` and `already_uses` from
the new needs check, plus `three_hours_back`, `who_uses_next` and
`build_next_alone`. The **Designs** tab gains `wonder_notice` and
`wonder_strategies`, and `follow_up_by` is now the check-in date picked on
the Field test step.

To turn the new columns on:

1. Copy the updated `session/sheet/Code.gs` into Apps Script, replacing what's there, and save.
2. Choose **Deploy → Manage deployments**, click the pencil on the current
   deployment, set **Version** to **New version**, and click **Deploy**.
   The web app address stays the same, so nothing else changes.

Until you do this, mini audits still arrive, but without the `source`
column and the extra answers. You can spot them by their `audit_id`, which
starts with `mini-`.

## Update for Before we meet and the needs assessment (Dec 16, 2026)

Clients can now fill in **https://beoutside.life/meet/** before the first session:
a short needs assessment and the tasks that fill their week. Send them that link
when you book. When they press **Send to Stu**:

- their answers land in **Participants** with `source` set to **before we meet**;
- you get an email with a **session link**. Log in to the session first, then open
  the link, and the session starts with their answers filled in. Saving the session
  later updates the same row instead of adding a new one.

New columns at the end of **Participants**: `working_well`, `three_months`,
`ai_feelings`, `stays_human`, `who_says_yes`, `next_path`, `recommended_next`,
`session_link`.

To turn it on, update the script once:

1. Copy the updated `session/sheet/Code.gs` into Apps Script, replacing what's there, and save.
2. Run **setup** once (your responses are kept).
3. **Deploy → Manage deployments**, click the pencil, set **Version** to **New version**, and **Deploy**.

The send address now lives in `/js/send.js` (public on purpose: it only lets
people send answers in). The homepage Mini Time Audit, Before we meet and the
session all use it. If you ever make a new deployment with a new address, change
it there.
