/* Homepage photos: a fresh mix on every visit.
   Each spot lists the photos it can show. On each page load every spot gets one
   at random, with no photo shown twice on the page. A season's list (spring from Mar 20,
   summer Jun 21, fall Sep 22, winter Dec 21) is tried first, then "year".
   To add a photo: put the .webp in /images, add its alt text to ALT, and list it below.
   Loaded in <head>: the images in the page have no src, so only the chosen photos download. */
window.SPOTS = {
  hero:      { winter: ["teton-barn-snow", "schwabacher-landing", "teton-alpenglow", "kayak-sunset"],
               spring: ["alpine-lake-blue", "film-hawthorn-sky", "lake-below-cliff", "kayak-sunset"],
               summer: ["alpine-lake-blue", "alpine-lake-camp", "kayak-sunset", "film-san-juan-kayaks"],
               fall:   ["schwabacher-landing", "teton-alpenglow", "bears-ears-ridge", "story-canyon-camp"] },
  // Field test: always a photo where the trail is the subject
  fieldTest: { winter: ["ski-trail"], spring: ["spring-trail"], summer: ["spring-trail", "mt-naomi-hike"], year: ["mt-naomi-hike"] },
  notice:    { year: ["summit-rocks", "film-petunias-pansies", "film-hawthorn-sky", "sunlit-cottonwood"] },
  wonder:    { year: ["lake-below-cliff", "kayak-sunset", "alpine-lake-camp", "teton-alpenglow"] },
  sketch:    { year: ["sunlit-cottonwood", "aspen-grove", "mt-naomi-trail", "bears-ears-ridge"] },
  publish:   { year: ["teton-alpenglow", "summit-rocks", "bears-ears-ridge", "schwabacher-landing"] },
  walkBand:  { winter: ["snowy-canyon-trail"], spring: ["film-petunias-pansies"], fall: ["aspen-grove"],
               year: ["alpine-lake-blue", "film-san-juan-kayaks", "story-canyon-camp"] },
  band2:     { winter: ["teton-barn-snow"], year: ["film-hawthorn-sky", "kayak-sunset", "film-petunias-pansies", "river-rafts-dawn"] },
  band3:     { year: ["film-san-juan-kayaks", "story-canyon-camp", "bears-ears-ridge", "alpine-lake-camp", "mt-naomi-trail"] }
};
window.ALT = {
  "alpine-lake-blue": "A blue alpine lake below green mountains",
  "alpine-lake-camp": "Pines and boulders above a green alpine lake",
  "aspen-grove": "White aspen trunks against a blue sky",
  "bears-ears-ridge": "A red rock ridge running into the desert",
  "film-hawthorn-sky": "White hawthorn blossoms against a deep blue sky",
  "film-petunias-pansies": "Purple and yellow wildflowers in bloom",
  "film-san-juan-kayaks": "Kayaks on a riverbank below red cliffs",
  "kayak-sunset": "A kayak on a still lake at a pink sunset",
  "lake-below-cliff": "A lake below a forested cliff",
  "mt-naomi-hike": "Hikers on a trail through a mountain meadow",
  "mt-naomi-trail": "A rocky peak above pines under a blue sky",
  "river-rafts-dawn": "Rafts pulled up on a riverbank at dawn",
  "schwabacher-landing": "The Grand Teton above a pond and evergreens",
  "ski-trail": "A snowy trail through the trees",
  "snowy-canyon-trail": "Snow on the ridges of a mountain canyon",
  "spring-trail": "A trail through green spring grass",
  "story-canyon-camp": "A tent below glowing red canyon walls",
  "summit-rocks": "Lichen-covered rocks on a summit above the valley",
  "sunlit-cottonwood": "Sun through cottonwood leaves",
  "teton-alpenglow": "The Tetons in pink alpenglow above golden autumn trees",
  "teton-barn-snow": "A barn below the snowy Tetons"
};
(function () {
  var d = new Date(), md = (d.getMonth() + 1) * 100 + d.getDate();
  var season = md >= 1221 || md < 320 ? "winter" : md < 621 ? "spring" : md < 922 ? "summer" : "fall";
  var used = {}, picked = {};
  function pickFrom(list) {
    var free = (list || []).filter(function (n) { return !used[n]; });
    return free.length ? free[Math.floor(Math.random() * free.length)] : null;
  }
  // Spots are filled in SPOTS order, so the hero gets first choice.
  Object.keys(window.SPOTS).forEach(function (spot) {
    var p = window.SPOTS[spot], n = pickFrom(p[season]) || pickFrom(p.year) || (p[season] || p.year)[0];
    used[n] = 1; picked[spot] = n;
  });
  function url(n) { return (window.BO_IMG && window.BO_IMG[n]) || "/images/" + n + ".webp"; }
  function fill(el) {
    var n = picked[el.dataset.spot];
    if (!n || el.getAttribute("src")) return;
    if (el.alt && window.ALT[n]) el.alt = window.ALT[n];
    el.src = url(n);
  }
  function scan(root) { (root.querySelectorAll ? root.querySelectorAll("img[data-spot]") : []).forEach(fill); }
  document.documentElement.dataset.season = season;
  window.boSeasons = { season: season, picked: picked, url: url };
  // Fill each image as soon as the parser adds it, so the photos start loading early.
  var mo = new MutationObserver(function (ms) {
    ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.matches("img[data-spot]")) fill(n); else scan(n); } }); });
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", function () { mo.disconnect(); scan(document); });
})();
