import { NextRequest, NextResponse } from "next/server";
import {
  COOKIE_MAX_AGE,
  COOKIE_NAME,
  checkLogin,
  createToken,
  getCommittedStatus,
  liveStatus,
  setSiteStatus,
  verifyToken,
} from "../../lib/site-control";

export const dynamic = "force-dynamic";

// This page is plain HTML served straight from this file, so it does not
// load your site's layout (and therefore does not load Tawk.to).

const CSS = `
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f3f4f6;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#1a1a1a}
.card{width:min(400px,92vw);background:#fff;border:1px solid #dcdde1;border-radius:10px;padding:28px}
h1{font-size:22px;margin:0 0 6px}
p{margin:0 0 18px;color:#555;line-height:1.5}
label{display:block;font-size:14px;margin:0 0 4px}
input{width:100%;padding:10px 12px;margin:0 0 14px;border:1px solid #b9bcc2;border-radius:6px;font-size:16px}
button{padding:10px 18px;border:0;border-radius:6px;font-size:16px;color:#fff;background:#1a1a1a;cursor:pointer}
button.link{background:none;color:#555;text-decoration:underline;padding:10px 6px}
.on{color:#1b7f3b;font-weight:700}.off{color:#b00020;font-weight:700}
.err{color:#b00020;margin:0 0 14px}
.info{color:#1b5e9e;margin:0 0 14px}
.row{display:flex;align-items:center;gap:6px}
`;

function page(body: string) {
  return new NextResponse(
    `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Site control</title>
<style>${CSS}</style></head><body><div class="card">${body}</div></body></html>`,
    {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    }
  );
}

const NOTES: Record<string, [string, string]> = {
  bad: ["err", "Wrong username or password."],
  save: [
    "err",
    "Could not save. Check that GITHUB_TOKEN is set in your hosting settings and has Contents: Read and write access to this repo.",
  ],
  deploying: [
    "info",
    "Saved. Console is redeploying now. The change goes live in about a minute.",
  ],
};

export async function GET(req: NextRequest) {
  const m = req.nextUrl.searchParams.get("m") || "";
  const note = NOTES[m] ? `<p class="${NOTES[m][0]}">${NOTES[m][1]}</p>` : "";

  if (!(await verifyToken(req.cookies.get(COOKIE_NAME)?.value))) {
    return page(`<h1>Owner sign in</h1><p>Sign in to control the site.</p>${note}
<form method="post" action="/admin">
<input type="hidden" name="action" value="login">
<label for="u">Username</label>
<input id="u" name="username" autocomplete="username" required autofocus>
<label for="p">Password</label>
<input id="p" name="password" type="password" autocomplete="current-password" required>
<button>Sign in</button></form>`);
  }

  const live = liveStatus();
  const saved = await getCommittedStatus();
  const on = saved === "on"; // the state the next click will change
  const pending =
    saved !== live
      ? `<p class="info">Switching to ${saved.toUpperCase()}. Console is deploying. Refresh in a minute.</p>`
      : "";
  return page(`<h1>Site control</h1>
<p>The site is <span class="${live === "on" ? "on" : "off"}">${live === "on" ? "ON" : "OFF"}</span>.
${live === "on" ? "Visitors can see the site." : "Visitors see the error page. You can still browse the site while signed in."}</p>
${pending}${note}
<div class="row">
<form method="post" action="/admin">
<input type="hidden" name="action" value="toggle">
<input type="hidden" name="status" value="${on ? "off" : "on"}">
<button style="background:${on ? "#b00020" : "#1b7f3b"}">${on ? "Turn site off" : "Turn site on"}</button></form>
<form method="post" action="/admin">
<input type="hidden" name="action" value="logout">
<button class="link">Sign out</button></form>
</div>`);
}

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const action = String(form.get("action") || "");
  const back = (m?: string) =>
    NextResponse.redirect(new URL(m ? `/admin?m=${m}` : "/admin", req.url), 303);

  if (action === "login") {
    const ok = await checkLogin(
      String(form.get("username") || ""),
      String(form.get("password") || "")
    );
    if (!ok) {
      await new Promise((r) => setTimeout(r, 600)); // slow down guessing
      return back("bad");
    }
    const res = back();
    res.cookies.set(COOKIE_NAME, await createToken(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: COOKIE_MAX_AGE,
    });
    return res;
  }

  if (action === "logout") {
    const res = back();
    res.cookies.set(COOKIE_NAME, "", { path: "/", maxAge: 0 });
    return res;
  }

  if (!(await verifyToken(req.cookies.get(COOKIE_NAME)?.value))) return back();

  if (action === "toggle") {
    try {
      await setSiteStatus(form.get("status") === "off" ? "off" : "on");
    } catch {
      return back("save");
    }
    return back("deploying");
  }
  return back();
}
