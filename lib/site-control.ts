// Everything the on/off system needs, in one file.
// Works in the Edge runtime (middleware) and Node (admin route).

export type SiteStatus = "on" | "off";
export const COOKIE_NAME = "site_admin";
export const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // stay signed in for 7 days

const enc = new TextEncoder();

/* ---------- login (username + password from Vercel env vars) ---------- */

async function hmac(data: string, key: string): Promise<string> {
  const k = await crypto.subtle.importKey(
    "raw",
    enc.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", k, enc.encode(data));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function signingKey(): string | null {
  const u = process.env.ADMIN_USERNAME;
  const p = process.env.ADMIN_PASSWORD;
  return u && p ? `${u}:${p}` : null;
}

export async function checkLogin(user: string, pass: string): Promise<boolean> {
  const u = process.env.ADMIN_USERNAME;
  const p = process.env.ADMIN_PASSWORD;
  if (!u || !p) return false;
  return safeEqual(
    await hmac(`${user}\n${pass}`, "login"),
    await hmac(`${u}\n${p}`, "login")
  );
}

export async function createToken(): Promise<string> {
  const key = signingKey();
  if (!key) throw new Error("Login is not configured");
  const exp = String(Date.now() + COOKIE_MAX_AGE * 1000);
  return `${exp}.${await hmac(exp, key)}`;
}

export async function verifyToken(token?: string): Promise<boolean> {
  const key = signingKey();
  if (!token || !key) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(await hmac(exp, key), sig);
}

/* ---------- on/off state (a file in your GitHub repo) ---------- */
// site-status.json is bundled into each deployment, so the live status is
// whatever was in that file when the current deployment was built.
// Toggling commits a new version of the file; Vercel then redeploys.

import statusFile from "../site-status.json";

export function liveStatus(): SiteStatus {
  return statusFile.status === "off" ? "off" : "on";
}

function repo() {
  const slug =
    process.env.GITHUB_REPO ||
    (process.env.VERCEL_GIT_REPO_OWNER && process.env.VERCEL_GIT_REPO_SLUG
      ? `${process.env.VERCEL_GIT_REPO_OWNER}/${process.env.VERCEL_GIT_REPO_SLUG}`
      : "");
  const branch =
    process.env.GITHUB_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || "main";
  const path = process.env.GITHUB_STATUS_PATH || "site-status.json";
  const token = process.env.GITHUB_TOKEN;
  if (!slug || !token) return null;
  return {
    url: `https://api.github.com/repos/${slug}/contents/${path}`,
    branch,
    token,
  };
}

function headers(token: string, accept = "application/vnd.github+json") {
  return {
    Authorization: `Bearer ${token}`,
    Accept: accept,
    "User-Agent": "site-toggle",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

// What is saved in GitHub right now (may be newer than what is live).
export async function getCommittedStatus(): Promise<SiteStatus> {
  const r = repo();
  if (!r) return liveStatus();
  try {
    const res = await fetch(`${r.url}?ref=${r.branch}`, {
      headers: headers(r.token, "application/vnd.github.raw+json"),
      cache: "no-store",
    });
    if (!res.ok) return liveStatus();
    return JSON.parse(await res.text()).status === "off" ? "off" : "on";
  } catch {
    return liveStatus();
  }
}

export async function setSiteStatus(status: SiteStatus): Promise<void> {
  const r = repo();
  if (!r) throw new Error("GITHUB_TOKEN is not set");

  const cur = await fetch(`${r.url}?ref=${r.branch}`, {
    headers: headers(r.token),
    cache: "no-store",
  });
  if (!cur.ok && cur.status !== 404) throw new Error("Could not read repo");
  const sha = cur.ok ? (await cur.json()).sha : undefined;

  const body = JSON.stringify({ status }, null, 2) + "\n";
  const res = await fetch(r.url, {
    method: "PUT",
    headers: headers(r.token),
    body: JSON.stringify({
      message: `Site turned ${status}`,
      content: btoa(body),
      branch: r.branch,
      ...(sha ? { sha } : {}),
    }),
  });
  if (!res.ok) throw new Error("Could not save to GitHub");
}

/* ---------- the page visitors see when the site is off ---------- */

// Self-contained copy of the "Error 502 / Connection Error" page.
// Edit the domain below if needed.
const DOMAIN = "languageangels.com";
const CF_CITY = "Singapore";

const check = `<svg class="badge" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#8dc63f"/><path d="M11 20.5l6 6 12-13" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const cross = `<svg class="badge" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#bd2426"/><path d="M13 13l14 14M27 13L13 27" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg>`;

export const maintenanceHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${DOMAIN} | 502: Bad gateway</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:"Open Sans","Segoe UI",Helvetica,Arial,sans-serif;color:#404040;background:#fff;-webkit-font-smoothing:antialiased}
.wrap{max-width:734px;margin:0 auto;padding:0 20px}
header{padding:32px 0 28px}
h1{margin:0;font-size:60px;font-weight:300;line-height:1.15;color:#404040}
h2.sub{margin:0;font-size:24px;font-weight:300;color:#9a9a9a}
.band{background:#e9e9e9;border-top:1px solid #dcdcdc;border-bottom:1px solid #dcdcdc;box-shadow:inset 0 4px 6px -4px rgba(0,0,0,.12);margin-top:0;padding:44px 0 40px;position:relative}
.band:after{content:"";position:absolute;left:calc(50% + 252px);bottom:-1px;border:14px solid transparent;border-bottom-color:#fff;border-top:0}
.cols{display:flex;justify-content:space-between;max-width:734px;margin:0 auto;padding:0 20px;gap:12px}
.node{flex:1;text-align:center;position:relative}
.node svg.ico{width:78px;height:68px;display:block;margin:0 auto}
.badge{width:40px;height:40px;position:absolute;left:50%;top:38px;margin-left:-20px}
.node .where{margin-top:44px;font-size:13px;color:#333}
.node .kind{margin-top:14px;font-size:20px;font-weight:300;color:#9a9a9a}
.node .state{font-size:20px;font-weight:400}
.ok{color:#8dc63f}.bad{color:#bd2426}
main{display:flex;gap:30px;max-width:734px;margin:0 auto;padding:36px 20px 24px}
main section{flex:1}
main h2{margin:0 0 18px;font-size:24px;font-weight:400;color:#404040}
main p{margin:0 0 14px;font-size:15px;line-height:1.55;color:#404040}
main p.k{font-weight:600;font-size:14px;margin-bottom:6px}
footer{max-width:734px;margin:12px auto 0;padding:14px 20px 28px;border-top:1px solid #e3e3e3;text-align:center;font-size:13px;color:#555}
a{color:#2f7bbf;text-decoration:none}
@media(max-width:720px){h1{font-size:44px}main{flex-direction:column}.band:after{display:none}.cols{flex-wrap:wrap}.node{flex-basis:30%}}
</style>
</head>
<body>
<header><div class="wrap"><h1>Error 502</h1><h2 class="sub">Connection Error</h2></div></header>
<div class="band"><div class="cols">
  <div class="node">
    <svg class="ico" viewBox="0 0 78 68"><rect x="2" y="2" width="74" height="62" rx="6" fill="#8d8d8d"/><rect x="9" y="19" width="60" height="38" fill="#e9e9e9"/><circle cx="12" cy="10" r="2.5" fill="#e9e9e9"/><circle cx="20" cy="10" r="2.5" fill="#e9e9e9"/><rect x="28" y="7" width="40" height="6" rx="2" fill="#e9e9e9"/></svg>
    ${check}
    <div class="where">You</div><div class="kind">Browser</div><div class="state ok">Working</div>
  </div>
  <div class="node">
    <svg class="ico" viewBox="0 0 120 68"><path d="M30 64C13 64 3 54 3 42c0-11 9-19 20-19 2-12 13-21 27-21 13 0 24 8 27 19 14 0 25 9 25 21 0 14-11 22-25 22z" fill="#8d8d8d"/></svg>
    ${check}
    <div class="where">${CF_CITY}</div><div class="kind">Cloudflare</div><div class="state ok">Working</div>
  </div>
  <div class="node">
    <svg class="ico" viewBox="0 0 78 68"><path d="M16 4h46l12 36v18c0 4-3 6-6 6H10c-3 0-6-2-6-6V40z" fill="#8d8d8d"/><rect x="12" y="38" width="54" height="16" rx="3" fill="#e9e9e9" opacity=".0"/><path d="M4 40h70" stroke="#e9e9e9" stroke-width="3"/><circle cx="62" cy="50" r="3" fill="#e9e9e9"/></svg>
    ${cross}
    <div class="where">${DOMAIN}</div><div class="kind">Host</div><div class="state bad">Error</div>
  </div>
</div></div>
<main>
  <section>
    <h2>What happened?</h2>
    <p>The initial connection between Cloudflare's network and the origin web server timed out. As a result, the web page can not be displayed.</p>
  </section>
  <section>
    <h2>What can I do?</h2>
    <p class="k">If you're a visitor of this website:</p>
    <p>Please try again in a few minutes.</p>
    <p class="k">If you're the owner of this website:</p>
    <p>Contact your hosting provider letting them know your web server is not completing requests. An Error 502 means that the request was able to connect to your web server, but that the request didn't finish. The most likely cause is that something on your server is hogging resources. <a href="https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-502-504/" rel="noopener">Additional troubleshooting information here.</a></p>
  </section>
</main>
<footer></footer>
</body>
</html>`;
