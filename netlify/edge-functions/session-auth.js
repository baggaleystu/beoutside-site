// Locks /session/ (Stu's client walkthrough) behind a username and password.
// Netlify's free plan ignores Basic-Auth rules in _headers, so this edge
// function checks the login itself on every request.
//
// The login lives only in Netlify: Project configuration > Environment
// variables > SESSION_LOGIN, written as  name:password . If it's missing,
// /session/ is hidden. The client-email key (SESSION_MAIL_KEY) is handed
// out here too, only after a correct login, so it's never public.
export default async (request, context) => {
  const login = (Netlify.env.get("SESSION_LOGIN") || "").trim();
  if (!/^[^:\s]+:\S{8,}$/.test(login)) {
    return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  const given = request.headers.get("authorization") || "";
  let expected;
  try { expected = "Basic " + btoa(login); } catch (e) { expected = "Basic " + btoa(unescape(encodeURIComponent(login))); }
  if (!same(given, expected)) {
    return new Response("Please log in to open the Be Outside session.", {
      status: 401,
      headers: {
        "WWW-Authenticate": 'Basic realm="Be Outside session", charset="UTF-8"',
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }
  const url = new URL(request.url);
  if (url.pathname === "/session/key.js") {
    const key = (Netlify.env.get("SESSION_MAIL_KEY") || "").trim();
    const body = /^[A-Za-z0-9_-]{24,80}$/.test(key) ? `window.BO_MAIL_KEY=${JSON.stringify(key)};\n` : "";
    return new Response(body, {
      headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" },
    });
  }
  const res = await context.next();
  const out = new Response(res.body, res);
  out.headers.set("Cache-Control", "no-store");
  out.headers.set("X-Robots-Tag", "noindex, nofollow");
  return out;
};

// compare without leaking how much matched
function same(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export const config = { path: ["/session", "/session/*"] };
