import { prisma } from "./db";

export type AuthState = {
  signedIn: boolean;
  username: string | null;
  userId: string | null;
  avatarUrl: string | null;
};

export async function getAuthState(): Promise<AuthState> {
  const settings = await prisma.settings.findUnique({ where: { id: "singleton" } });
  if (!settings?.freelancerToken) {
    return { signedIn: false, username: null, userId: null, avatarUrl: null };
  }
  if (settings.freelancerExpiresAt && settings.freelancerExpiresAt < new Date()) {
    return { signedIn: false, username: null, userId: null, avatarUrl: null };
  }
  return {
    signedIn: true,
    username: settings.freelancerUsername,
    userId: settings.freelancerUserId,
    avatarUrl: settings.freelancerAvatarUrl,
  };
}

export function getOAuthConfig() {
  const clientId = process.env.FREELANCER_CLIENT_ID ?? "";
  const clientSecret = process.env.FREELANCER_CLIENT_SECRET ?? "";
  const redirectUri =
    process.env.FREELANCER_REDIRECT_URI ?? "http://localhost:4323/api/auth/freelancer/callback";
  return {
    clientId,
    clientSecret,
    redirectUri,
    configured: Boolean(clientId && clientSecret),
  };
}
