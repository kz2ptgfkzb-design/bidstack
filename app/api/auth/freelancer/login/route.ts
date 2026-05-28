import { buildOAuthAuthorizeUrl } from "@/lib/freelancer-client";
import { getOAuthConfig } from "@/lib/auth";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";

export async function GET() {
  const cfg = getOAuthConfig();
  if (!cfg.configured) {
    return NextResponse.json(
      {
        error:
          "Freelancer OAuth not configured. Set FREELANCER_CLIENT_ID and FREELANCER_CLIENT_SECRET in .env. Register an app at https://developers.freelancer.com to get them.",
      },
      { status: 500 },
    );
  }
  const state = crypto.randomBytes(16).toString("hex");
  const cookieStore = await cookies();
  cookieStore.set("fl_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });
  const url = buildOAuthAuthorizeUrl({
    clientId: cfg.clientId,
    redirectUri: cfg.redirectUri,
    state,
  });
  return NextResponse.redirect(url);
}
