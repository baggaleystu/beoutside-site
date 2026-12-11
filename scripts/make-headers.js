// Runs on every Netlify deploy (see netlify.toml).
// Puts /session/ (Stu's client walkthrough) behind a password.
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

// The email key lets the session page ask Stu's Sheet script to email a
// client. It lives only in Netlify (SESSION_MAIL_KEY) and in the script's
// private settings, and is written here only when /session/ is locked,
// so it's never public. Without it, the email button stays off.
const mailKey = (process.env.SESSION_MAIL_KEY || "").trim();
if (/^[^:\s]+:\S{8,}$/.test(login) && /^[A-Za-z0-9_-]{24,80}$/.test(mailKey)) {
  fs.writeFileSync("session/key.js", `window.BO_MAIL_KEY=${JSON.stringify(mailKey)};\n`);
  console.log("make-headers: client email is on.");
} else {
  console.log("make-headers: SESSION_MAIL_KEY is not set, so client email is off.");
}
