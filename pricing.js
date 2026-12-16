// Be Outside prices — one list, used by the homepage and the client session.
// To change a price, edit it here and redeploy. Numbers only (no $ signs).
// "range" items show as from–to. "from" items show "from $X".
window.BO_PRICING = {
  founding: {
    on: true,
    percent: 30,
    spots: 10,
    spotsLeft: 10,          // update by hand as founding clients sign on
    until: "2027-03-31",    // founding prices end on this date or when spots fill
    label: "Founding client",
    terms: "30% off your first project for our first 10 clients, through March 31, 2027. In return: a 15-minute feedback call after two weeks, your before-and-after hours, and permission to share the results without your name.",
  },
  groups: [
    { key: "start",   label: "Start" },
    { key: "build",   label: "Build" },
    { key: "district", label: "Pilots" },
    { key: "train",   label: "Train" },
    { key: "support", label: "Support" },
  ],
  items: [
    { id: "session",  group: "start", name: "Time Audit working session", desc: "90 minutes with your team: a 20-minute audit to find the hours, then we choose one task and build the first piece together. Credited toward a build booked within 30 days.", price: 350, founding: 250 },
    { id: "starter",  group: "build", name: "Workflow build · starter", desc: "One workflow: AI instructions, a better workflow, or both, plus templates and a two-week check-in.", price: 1500, founding: 1050 },
    { id: "team",     group: "build", name: "Workflow build · team", desc: "Up to three workflows, or one small custom tool, with a check-in for each.", range: [3500, 5000], foundingRange: [2450, 3500] },
    { id: "app",      group: "build", name: "Custom app or tool", desc: "A tool built for one job your people do every week. Scoped together, then quoted.", from: 6000, foundingFrom: 4200 },
    { id: "pilot",    group: "district", name: "District pilot", desc: "A full-day Build workshop for a pilot team, six weeks of guided field-test coaching, and a showcase where your district picks the tools worth scaling. Everything is built inside the systems your district already approves, and student data never leaves them.", price: 7500, founding: 5250 },
    { id: "teampilot", group: "district", name: "Business team pilot", desc: "A Time Audit session, one workflow built for your team, and a half-day training so everyone can use it and build the next one.", price: 2750, founding: 1925 },
    { id: "half",     group: "train", name: "Staff training · half day", desc: "Up to 30 people, hands-on, with breathing room built in.", price: 1200, founding: 850 },
    { id: "full",     group: "train", name: "Staff training · full day", desc: "Up to 30 people. Everyone leaves with something they built.", price: 2200, founding: 1550 },
    { id: "virtual",  group: "train", name: "Staff training · 90-min virtual", desc: "A live online session for any size team.", price: 600, founding: 425 },
    { id: "family",   group: "train", name: "Homeschool family workshop", desc: "A group workshop for homeschool families: use AI to plan your weeks and make reading practice for each child. Priced per family, 6 families minimum.", price: 95, founding: 65, unit: "family" },
    { id: "quickkit", group: "train", name: "Quick-start kit", desc: "A short guide and prompt cards for one workflow, ready to hand to your team.", price: 400, founding: 275 },
    { id: "fullkit",  group: "train", name: "Full training kit", desc: "Slides, a facilitator guide, handouts and practice examples for a one-hour session your people can lead.", price: 1200, founding: 850 },
    { id: "support",  group: "support", name: "Ongoing support", desc: "Monthly office hours and updates as your tools grow. Founding rate for the first six months.", price: 400, founding: 275, unit: "month" },
    { id: "hourly",   group: "support", name: "Anything else", desc: "Small fixes, extra sessions and one-off help.", price: 150, unit: "hour" },
  ],
  notes: [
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
