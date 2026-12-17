// Be Outside prices — one list, used by the homepage and the client session.
// To change a price, edit it here and redeploy. Numbers only (no $ signs).
// "range" items show as from–to. "from" items show "from $X".
// Groups run as a ladder: Start → Build Workshop → Build & Coach → Grow, plus Done for You.
// "lead" picks which items set the price shown in that strip.
// A group with ways:false is left out of the summary strip at the top of the prices.
// An item with "badge" shows a small label beside its name.
// An item with "hidden: true" is saved for later: not shown on the homepage or offered in the session.
// Founding prices apply to the client's first project (the largest item), plus the support founding rate.
window.BO_PRICING = {
  founding: {
    on: true,
    percent: 20,
    spots: 10,
    spotsLeft: 10,          // update by hand as founding clients sign on
    until: "2027-03-31",    // founding prices end on this date or when spots fill
    label: "Founding client",
    terms: "20% off your first project for our first 10 clients, through March 31, 2027. In return: a 15-minute feedback call after two weeks, your before-and-after hours, and permission to share the results without your name.",
  },
  groups: [
    { key: "start",   label: "Start here" },
    { key: "train",   label: "Build Workshop", lead: ["half", "full"] },
    { key: "build",   label: "Done for You" },
    { key: "coach",   label: "Build & Coach" },
    { key: "grow",    label: "Grow" },
    { key: "more",    label: "More options", ways: false },
  ],
  items: [
    // Launch list: these show on the site.
    { id: "session", group: "start", name: "Time Audit working session", desc: "90 minutes with your team: a 20-minute audit to find the hours, then we choose one task and build the first piece together. Credited toward anything you book within 30 days.", price: 350, founding: 280 },

    { id: "half",    group: "train", name: "Build Workshop · half day", desc: "Hands-on, with breathing room built in. Your team builds a tool and learns to build the next one. Live, not recorded.", price: 1400, founding: 1120 },
    { id: "full",    group: "train", name: "Build Workshop · full day", desc: "A full day of building. Everyone leaves with a tool they built and the skill to build the next one. Live, not recorded.", price: 2500, founding: 2000 },
    { id: "virtual", group: "train", name: "Build Workshop · 90-min virtual", desc: "A live online session for one team: build your next tool together from wherever you are. Live, not recorded.", price: 600, founding: 480 },

    { id: "starter", group: "build", name: "Done for You · Single", desc: "One thing built for one job: a smart spreadsheet, a template set, a form, a report, an AI assistant with ready instructions, or a smoother process. Delivered with a how-to and a two-week check-in.", price: 1500, founding: 1200 },

    { id: "support", group: "grow", name: "Ongoing support", desc: "A monthly office hour and two hours of fixes and updates as your tools grow. Founding rate for the first six months.", price: 400, founding: 320, unit: "month" },

    { id: "quickkit", group: "more", name: "Quick-start kit", desc: "Add-on: a short guide and prompt cards for one workflow, ready to hand to your team. Licensed to one grade, department or team. Each added grade or school gets its own license.", price: 400, founding: 320 },
    { id: "fullkit",  group: "more", name: "Full training kit", desc: "Add-on: slides, a facilitator guide, handouts and practice examples so your team can teach it again. Licensed to one grade, department or team. Each added grade or school gets its own license.", price: 1200, founding: 960 },

    // Saved for later: hidden: true keeps these off the site and out of the session.
    // To release one, delete "hidden: true," from its line.
    { hidden: true, id: "pilot",   group: "coach", name: "Build & Coach", badge: "Most time back per dollar", desc: "A full-day Build Workshop, then six weeks of coaching (a weekly 60-minute session plus feedback) while one team of up to 12 uses the tools in their real work, ending with a showcase where you decide what's worth growing. Schools: built inside your district's approved systems, and student data never leaves them. Businesses: built around your real workflows, and customer data stays private. Extra team members $150 each. Teams under 8: start with a Build Workshop or a Done for You · Single.", price: 7500, founding: 6000 },
    { hidden: true, id: "grow",    group: "grow",  name: "Each added school or team", desc: "After Build & Coach: a half-day Build Workshop for the next school or team, plus three weeks of coaching with the tools your first team already proved.", price: 3000 },
    { hidden: true, id: "team",    group: "build", name: "Done for You · Team", desc: "Up to three connected pieces, like a spreadsheet that feeds a report, a form that feeds a dashboard, or a set of AI assistants for different roles. A check-in for each.", range: [3500, 5000], foundingRange: [2800, 4000] },
    { hidden: true, id: "app",     group: "build", name: "Done for You · Custom app", desc: "A full app built for one job your people do every week, like a tracker, a scheduling tool, a feedback tool or a dashboard. Scoped together, then quoted.", from: 6000, foundingFrom: 4800 },
    { hidden: true, id: "family",   group: "more", name: "Homeschool family workshop", desc: "A small group workshop for homeschool families: use AI to plan your weeks and make reading practice for each child. Priced per family, 6 to 10 families. Live, not recorded.", price: 95, founding: 76, unit: "family" },
    { hidden: true, id: "hourly",   group: "more", name: "Anything else", desc: "Small fixes, extra sessions and one-off help.", price: 150, unit: "hour" },
  ],
  notes: [
    "Every workshop is for one small team, so everyone gets real help. More people? Each team books its own session, or adds a kit to teach it themselves.",
    "Bigger project? Coaching for a team, several tools, or a custom app. Let's talk.",
    "Sessions are live and not recorded.",
    "Half to book your date, half when the work is done.",
    "Travel outside Cache Valley is added at cost.",
    "Invoices come by email, and you can pay online by card. Schools: purchase orders welcome, and a W-9 is available.",
  ],
};

// Helpers shared by both pages.
(function (P) {
  var money = function (n) { return "$" + Number(n).toLocaleString("en-US"); };
  var per = function (it) { return it.unit ? "/" + (it.unit === "month" ? "mo" : it.unit === "hour" ? "hr" : it.unit) : ""; };
  P.foundingOpen = function () {
    var f = P.founding; if (!f || !f.on || f.spotsLeft <= 0) return false;
    var end = new Date(f.until + "T23:59:59"); return new Date() <= end;
  };
  P.priceText = function (it, founding) {
    if (founding) {
      if (it.foundingRange) return money(it.foundingRange[0]) + "–" + money(it.foundingRange[1]).slice(1);
      if (it.foundingFrom != null) return "from " + money(it.foundingFrom);
      if (it.founding != null) return money(it.founding) + per(it);
      return null;
    }
    if (it.range) return money(it.range[0]) + "–" + money(it.range[1]).slice(1);
    if (it.from != null) return "from " + money(it.from);
    return money(it.price) + per(it);
  };
  // A fixed amount for totals; ranges, "from" prices, hourly and monthly items don't add up cleanly.
  P.fixed = function (it, founding) {
    if (it.unit || it.range || it.from != null) return null;
    return founding && it.founding != null ? it.founding : it.price;
  };
  P.money = money;
  P.untilText = function () {
    return new Date(P.founding.until + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  };
})(window.BO_PRICING);
