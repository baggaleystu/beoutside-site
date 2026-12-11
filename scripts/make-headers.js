// Runs on every Netlify deploy (see netlify.toml).
// Hides /session/ if no login is set. The password check itself is done by
// the edge function in netlify/edge-functions/session-auth.js, because
// Netlify's free plan ignores Basic-Auth rules in _headers.
// The password lives only in Netlify: Site configuration > Environment
// variables > SESSION_LOGIN, written as  name:password  (for example
// stu:some-long-phrase). It is never stored in this repository.
// If SESSION_LOGIN is missing, /session/ is hidden instead of left open.
const fs = require("fs");
const login = (process.env.SESSION_LOGIN || "").trim();
const base = fs.existsSync("_headers") ? fs.readFileSync("_headers", "utf8") : "";
if (/^[^:\s]+:\S{8,}$/.test(login)) {
  fs.writeFileSync("_headers", base + `\n/session\n  Basic-Auth: ${login}\n/session/*\n  Basic-Auth: ${login}\n  X-Robots-Tag: noindex, nofollow\n`);
  console.log("make-headers: /session/ is password protected.");
} else {
  fs.appendFileSync("_redirects", "\n/session/* /404.html 404!\n/session /404.html 404!\n");
  console.log("make-headers: SESSION_LOGIN is not set (or too short), so /session/ is hidden.");
}

// The client-email key is no longer written into the site. The edge
// function (netlify/edge-functions/session-auth.js) hands it out only
// after a correct login. Remove any copy left from an older build.
try { fs.unlinkSync("session/key.js"); } catch (e) {}
