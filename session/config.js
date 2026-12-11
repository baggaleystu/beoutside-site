// ─────────────────────────────────────────────────────────────
// Be Outside Time Audit: settings
//
// This is the one file to edit when you want to change how tasks
// are scored, what the example tasks are, or the "What will you do
// with the time?" choices. Save it and the tool picks up the change.
// ─────────────────────────────────────────────────────────────

window.TIME_AUDIT_CONFIG = {

  // ── Scoring ────────────────────────────────────────────────
  // AI-fit score = repeats + mistake cost + energy drain (0–6).
  // "Checked before it goes out?": No scores high, Always scores 0.
  scoring: {
    repetitive: { yes: 2, somewhat: 1, no: 0 },
    risk: { easy: 2, check: 1, serious: 0 },
    // Energy drain 1–5, scaled to 0–2 points.
    energy: { 1: 0, 2: 1, 3: 1, 4: 2, 5: 2 },

    // Checked top to bottom: the first band whose `min` the score
    // reaches is the one used. `winBack` is the share of the task's
    // hours we estimate AI could give back (0.5 = 50%).
    bands: [
      { min: 5, key: "great",    label: "Great AI candidate", winBack: 0.50 },
      { min: 3, key: "possible", label: "Possible",           winBack: 0.25 },
      { min: 0, key: "human",    label: "Keep it human",      winBack: 0.00 },
    ],
  },

  // ── "Checked before it goes out?" ─────────────────────────
  // Each task starts with a guess from its name. Words in "always" set it to
  // Always (scores like a high-stakes task); words in "no" set it to No.
  // Anything else starts at Sometimes. Tapping a choice overrides the guess.
  reviewGuess: {
    always: ["iep", "504", "report card", "grades", "transcript", "contract", "legal", "payroll", "invoice", "billing", "tax", "medical", "health", "safety", "compliance", "discipline", "incident", "evaluation", "hr ", "hiring"],
    no:     ["social", "post", "brainstorm", "idea", "agenda", "meeting notes", "outline", "practice"],
  },

  // ── Audiences ──────────────────────────────────────────────
  // Changes only the example tasks and wording.
  audiences: {
    school: {
      label: "School / District",
      yearLabel: "school year",
      weeksPerYear: 36,
      rolePlaceholder: "e.g. 4th grade teacher",
      orgPlaceholder: "e.g. Ridgeview Elementary",
      examples: [
        { task: "Grading writing",                              idea: "Feedback tool for student writing" },
        { task: "Building reading groups from screener data",   idea: "Reading-group builder from screener scores" },
        { task: "Parent emails and newsletters",                idea: "Newsletter and parent-email drafter" },
        { task: "Lesson planning",                              idea: "Lesson plan starter from your standards and materials" },
        { task: "Data reports",                                 idea: "Report writer that turns your data into a summary" },
        { task: "IEP/504 paperwork",                            idea: "IEP/504 paperwork helper that drafts from your notes" },
        { task: "Making materials",                             idea: "Materials maker for leveled passages and practice pages" },
      ],
    },
    business: {
      label: "Business / Team",
      yearLabel: "work year",
      weeksPerYear: 48,
      rolePlaceholder: "e.g. office manager",
      orgPlaceholder: "e.g. Valley Landscaping",
      examples: [
        { task: "Client follow-ups",              idea: "Follow-up email drafter from your call notes" },
        { task: "Quotes and proposals",           idea: "Proposal builder from your past quotes" },
        { task: "Weekly reports",                 idea: "Weekly report writer from your numbers" },
        { task: "Scheduling",                     idea: "Scheduling helper that drafts invites and reminders" },
        { task: "Onboarding new staff",           idea: "Onboarding guide and checklist builder" },
        { task: "Inventory or sales summaries",   idea: "Sales and inventory summary from your spreadsheet" },
        { task: "Social posts",                   idea: "Social post drafter in your own voice" },
      ],
    },
    homeschool: {
      label: "Homeschool / Co-op",
      yearLabel: "school year",
      weeksPerYear: 36,
      sizeLabel: "Families in your group",
      rolePlaceholder: "e.g. homeschool parent or co-op coordinator",
      orgPlaceholder: "e.g. your co-op or family name",
      examples: [
        { task: "Planning the week's lessons",          idea: "Weekly plan builder from your curriculum and each child's level" },
        { task: "Making reading practice",              idea: "Reading passages written for the phonics skills each child is learning" },
        { task: "Portfolios and progress notes",        idea: "Progress notes drafted from photos, work samples and your notes" },
        { task: "Co-op schedules and sign-ups",         idea: "Schedule and sign-up helper that drafts reminders" },
        { task: "Co-op family emails",                  idea: "Family email and newsletter drafter" },
        { task: "Finding and adapting curriculum",      idea: "Curriculum checker that matches materials to the Utah Core" },
        { task: "Field trip and nature day planning",   idea: "Field day planner tied to what you're studying" },
      ],
    },
  },

  // ── Kinds of work (for the insights in your Sheet) ────────
  // Each task gets the first kind whose words appear in its name.
  // It can be changed with one tap in the walkthrough.
  categories: [
    { key: "social",     label: "Social & marketing",      words: ["social", "instagram", "facebook", "tiktok", "marketing", "post", "ad "] },
    { key: "feedback",   label: "Feedback & grading",      words: ["grade", "grading", "feedback", "rubric", "essay", "assess", "review"] },
    { key: "comms",      label: "Emails & messages",       words: ["email", "newsletter", "letter", "message", "follow", "reply", "parent", "family", "families", "announce", "inbox", "update"] },
    { key: "data",       label: "Data & reports",          words: ["data", "report", "screener", "spreadsheet", "numbers", "sales", "inventory", "summary", "groups", "portfolio", "progress"] },
    { key: "planning",   label: "Planning & materials",    words: ["lesson", "plan", "unit", "curriculum", "material", "passage", "worksheet", "slides", "onboard", "training", "guide"] },
    { key: "scheduling", label: "Scheduling",              words: ["schedul", "calendar", "shift", "coverage", "booking", "appointment", "meeting"] },
    { key: "documents",  label: "Documents & paperwork",   words: ["quote", "proposal", "bid", "estimate", "invoice", "form", "order", "paperwork", "contract", "iep", "504"] },
    { key: "questions",  label: "Repeat questions",        words: ["question", "faq", "customer", "support", "call"] },
    { key: "other",      label: "Other",                   words: [] },
  ],

  teamSizes: ["Just me", "2–10", "11–50", "51–250", "250+"],

  // ── Tool ideas for tasks people type themselves ───────────
  // If a task's name contains any of these words, it gets this idea.
  // Checked top to bottom; the first match wins.
  ideaRules: [
    { words: ["grade", "grading", "feedback", "essay", "rubric"],      idea: "Feedback tool for student writing" },
    { words: ["reading group", "screener", "dibels", "acadience"],     idea: "Reading-group builder from screener scores" },
    { words: ["newsletter", "parent", "family", "families"],           idea: "Newsletter and parent-email drafter" },
    { words: ["lesson", "unit plan", "curriculum"],                    idea: "Lesson plan starter from your standards and materials" },
    { words: ["iep", "504"],                                           idea: "IEP/504 paperwork helper that drafts from your notes" },
    { words: ["material", "worksheet", "passage", "slides", "practice"], idea: "Materials maker for leveled passages and practice pages" },
    { words: ["follow-up", "follow up", "followup"],                   idea: "Follow-up email drafter from your call notes" },
    { words: ["quote", "proposal", "bid", "estimate"],                 idea: "Proposal builder from your past quotes" },
    { words: ["schedul", "calendar", "booking", "appointment"],        idea: "Scheduling helper that drafts invites and reminders" },
    { words: ["onboard", "training", "new hire", "new staff"],         idea: "Onboarding guide and checklist builder" },
    { words: ["inventory", "sales"],                                   idea: "Sales and inventory summary from your spreadsheet" },
    { words: ["social", "instagram", "facebook", "post"],              idea: "Social post drafter in your own voice" },
    { words: ["report", "data", "spreadsheet"],                        idea: "Report writer that turns your data into a summary" },
    { words: ["email", "inbox", "message"],                            idea: "Email drafter for the replies you write most" },
    { words: ["meeting", "minutes", "notes"],                          idea: "Meeting notes and next-steps summarizer" },
  ],

  // ── Sending results to your Google Sheet ──────────────────
  // Paste the web app address from Apps Script between the quotes
  // (see session/sheet/SETUP.md). Leave it empty and the Send
  // button stays hidden; participants can still export files.
  sendTo: {
    url: "https://script.google.com/macros/s/AKfycbwjgUEv7mT_EcN8xutxUiqZhVwWloudoFkXQv8Ux4r-L1ZhUuRznVTDnGbuSl6icA/exec",
    buttonLabel: "Send to Stu",
    who: "Stu at Be Outside",
    // Days until Stu's check-in, shown on the plan and in the Sheet.
    followUpDays: 14,
  },

  // ── "What will you do with the time?" ─────────────────────
  timeChoices: [
    "A walk outside",
    "Time with my people",
    "A few quiet minutes to breathe",
  ],
};
