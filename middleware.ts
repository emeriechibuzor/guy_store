import { NextRequest, NextResponse } from "next/server";
import {
  COOKIE_NAME,
  liveStatus,
  maintenanceHtml,
  verifyToken,
} from "./lib/site-control";

export async function middleware(req: NextRequest) {
  if (liveStatus() === "on") return NextResponse.next();

  // The owner (signed in at /admin) can still browse the site while it's off.
  if (await verifyToken(req.cookies.get(COOKIE_NAME)?.value))
    return NextResponse.next();

  return new NextResponse(maintenanceHtml, {
    status: 503, // change to 502 if you want the status code to match the page
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Retry-After": "3600",
      "Cache-Control": "no-store",
    },
  });
}

export const config = {
  // Everything except Next assets and the /admin page itself.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|admin(?:/|$)).*)"],
};
