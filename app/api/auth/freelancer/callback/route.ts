import { exchangeOAuthCode, fetchSelf } from "@/lib/freelancer-client";
import { getOAuthConfig } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieStore = await cookies();
  const expectedState = cookieStore.get("fl_oauth_state")?.value;

  if (!code) return NextResponse.json({ error: "missing code" }, { status: 400 });
  if (!state || state !== expectedState) {
    return NextResponse.json({ error: "state mismatch" }, { status: 400 });
  }

  const cfg = getOAuthConfig();
  if (!cfg.configured) {
    return NextResponse.json({ error: "OAuth not configured" }, { status: 500 });
  }

  try {
    const token = await exchangeOAuthCode({
      code,
      clientId: cfg.clientId,
      clientSecret: cfg.clientSecret,
      redirectUri: cfg.redirectUri,
    });

    const self = await fetchSelf(token.access_token);
    const expiresAt = token.expires_in
      ? new Date(Date.now() + token.expires_in * 1000)
      : null;

    await prisma.settings.upsert({
      where: { id: "singleton" },
      create: {
        id: "singleton",
        freelancerToken: token.access_token,
        freelancerRefreshToken: token.refresh_token,
        freelancerExpiresAt: expiresAt,
        freelancerUserId: self.userId,
        freelancerUsername: self.username,
        freelancerAvatarUrl: self.avatarUrl,
      },
      update: {
        freelancerToken: token.access_token,
        freelancerRefreshToken: token.refresh_token,
        freelancerExpiresAt: expiresAt,
        freelancerUserId: self.userId,
        freelancerUsername: self.username,
        freelancerAvatarUrl: self.avatarUrl,
      },
    });

    cookieStore.delete("fl_oauth_state");
    return NextResponse.redirect(new URL("/jobs", req.url));
  } catch (err) {
    return NextResponse.json(
      { error: "OAuth exchange failed", detail: String(err) },
      { status: 500 },
    );
  }
}
