/* Seasonal photos for the homepage.
   To add or change a photo: put the .webp in /images and edit SPOTS below.
   Seasons: winter (Dec–Feb), spring (Mar–May), summer (Jun–Aug), fall (Sep–Nov).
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
  // trail photos only
  fieldTest:{ year: "mt-naomi-hike", winter: "ski-trail", spring: "alpine-lake-blue", summer: "mt-naomi-hike", fall: "snowy-canyon-trail" },
  publish:  { year: "teton-alpenglow" }
};
(function () {
  var M = ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "fall", "fall", "fall", "winter"];
  var q = new URLSearchParams(location.search).get("season");
  var season = M.indexOf(q) > -1 ? q : M[new Date().getMonth()];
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
