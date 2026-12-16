/* Seasonal photos for the homepage.
   To add or change a photo: put the .webp in /images and edit SPOTS below.
   Seasons change on the calendar dates: spring Mar 20, summer Jun 21, fall Sep 22, winter Dec 21.
   "year" is the best year-round photo, used when a season has none.
   The Field test stop only ever gets trail photos.
   The share image and search data image stay fixed and are not listed here. */
window.SPOTS = {
  hero:     { year: "winter-alpenglow", winter: "winter-alpenglow", spring: "film-petunias-pansies", summer: "alpine-lake-camp", fall: "schwabacher-landing" },
  walkBand: { year: "mt-naomi-hike", winter: "snowy-canyon-trail", spring: "trail-walk-grove", summer: "alpine-lake-blue", fall: "aspen-grove" },
  band2:    { year: "teton-barn-snow", winter: "teton-barn-snow", spring: "film-hawthorn-sky", summer: "kayak-sunset", fall: "red-rock-sunset" },
  band3:    { year: "taggart-lake", winter: "taggart-lake", spring: "film-white-flowers-golden", summer: "film-san-juan-kayaks", fall: "story-canyon-camp" },
  notice:   { year: "moose-pond" },
  wonder:   { year: "lake-stars", spring: "lake-below-cliff" },
  sketch:   { year: "rabbitbrush-tetons", spring: "sunlit-cottonwood" },
  // Field test: trail photos only, where the trail is clearly the subject
  fieldTest:{ year: "mt-naomi-hike", winter: "ski-trail", spring: "spring-trail" },  // a photo where the trail is the subject, in every season
  publish:  { year: "teton-alpenglow" }
};
(function () {
  // Seasons turn on the equinoxes and solstices (dates for Utah; they shift by a day at most):
  // spring Mar 20, summer Jun 21, fall Sep 22, winter Dec 21.
  var d = new Date(), md = (d.getMonth() + 1) * 100 + d.getDate();
  var season = md >= 1221 || md < 320 ? "winter" : md < 621 ? "spring" : md < 922 ? "summer" : "fall";
  function src(spot, s) { var p = window.SPOTS[spot]; if (!p) return null; var n = p[s] || p.year; return (window.BO_IMG && window.BO_IMG[n]) || "images/" + n + ".webp"; }
  function apply(s) {
    season = s;
    document.documentElement.dataset.season = s;
    document.querySelectorAll("[data-spot]").forEach(function (el) {
      var u = src(el.dataset.spot, s);
      if (u && el.getAttribute("src") !== u) el.setAttribute("src", u);
    });
  }
  window.boSeasons = { apply: apply, src: src, get season() { return season; } };
  apply(season);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { apply(season); });
})();
