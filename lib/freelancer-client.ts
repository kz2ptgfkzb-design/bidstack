import { prisma } from "./db";
import { getOAuthConfig } from "./auth";

/**
 * Freelancer.com REST API client with token refresh, user enrichment,
 * and structured error handling.
 */

const BASE = "https://www.freelancer.com/api";
const OAUTH_BASE = "https://accounts.freelancer.com/oauth";

export type RemoteProject = {
  externalId: string;
  title: string;
  description: string;
  budgetMin: number;
  budgetMax: number;
  currency: string;
  jobs: string[];
  clientName: string;
  clientRating: number | null;
  postedAt: Date;
};

export type SearchOptions = {
  jobs?: string[];
  minBudget?: number;
  maxBudget?: number;
};

export type PlaceBidError = {
  code: "rate_limited" | "insufficient_bids" | "scope" | "auth" | "invalid" | "unknown";
  message: string;
  retryAfterSeconds?: number;
};

export type PlaceBidResult =
  | { ok: true; externalBidId: string | null }
  | { ok: false; error: PlaceBidError };

async function refreshAccessToken(): Promise<string | null> {
  const settings = await prisma.settings.findUnique({ where: { id: "singleton" } });
  if (!settings?.freelancerRefreshToken) return null;
  const cfg = getOAuthConfig();
  if (!cfg.configured) return null;

  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: settings.freelancerRefreshToken,
    client_id: cfg.clientId,
    client_secret: cfg.clientSecret,
  });

  const res = await fetch(`${OAUTH_BASE}/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!res.ok) {
    console.error("Token refresh failed:", res.status, await res.text());
    return null;
  }

  const data = (await res.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
  };
  const expiresAt = data.expires_in ? new Date(Date.now() + data.expires_in * 1000) : null;
  await prisma.settings.update({
    where: { id: "singleton" },
    data: {
      freelancerToken: data.access_token,
      freelancerRefreshToken: data.refresh_token ?? settings.freelancerRefreshToken,
      freelancerExpiresAt: expiresAt,
    },
  });
  return data.access_token;
}

async function getToken(): Promise<string | null> {
  const settings = await prisma.settings.findUnique({ where: { id: "singleton" } });
  if (!settings?.freelancerToken) return process.env.FREELANCER_OAUTH_TOKEN ?? null;

  // Refresh proactively if expired or expiring within 60 seconds
  if (
    settings.freelancerExpiresAt &&
    settings.freelancerExpiresAt.getTime() - Date.now() < 60_000 &&
    settings.freelancerRefreshToken
  ) {
    const refreshed = await refreshAccessToken();
    if (refreshed) return refreshed;
  }

  return settings.freelancerToken;
}

async function authHeaders(): Promise<HeadersInit> {
  const token = await getToken();
  if (!token) throw new Error("Not signed in to Freelancer");
  return {
    "Freelancer-OAuth-V1": token,
    "Content-Type": "application/json",
  };
}

export function isLive() {
  return process.env.FREELANCER_LIVE === "1";
}

export function buildOAuthAuthorizeUrl({
  clientId,
  redirectUri,
  scope = "basic fln:project_create fln:bid_create",
  state,
}: {
  clientId: string;
  redirectUri: string;
  scope?: string;
  state: string;
}) {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: redirectUri,
    prompt: "select_account",
    scope,
    state,
  });
  return `${OAUTH_BASE}/authorise?${params}`;
}

export async function exchangeOAuthCode({
  code,
  clientId,
  clientSecret,
  redirectUri,
}: {
  code: string;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}) {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: redirectUri,
  });
  const res = await fetch(`${OAUTH_BASE}/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) throw new Error(`OAuth exchange failed ${res.status}: ${await res.text()}`);
  return (await res.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
    token_type?: string;
  };
}

export async function fetchSelf(token: string) {
  const res = await fetch(`${BASE}/users/0.1/self/`, {
    headers: { "Freelancer-OAuth-V1": token },
  });
  if (!res.ok) throw new Error(`fetchSelf ${res.status}`);
  const data = (await res.json()) as { result?: Record<string, unknown> };
  const r = data.result ?? {};
  return {
    userId: String(r.id ?? ""),
    username: String(r.username ?? ""),
    avatarUrl: r.avatar ? String(r.avatar) : null,
  };
}

type FreelancerUser = {
  display_name?: string;
  public_name?: string;
  username?: string;
  reputation?: {
    entire_history?: { overall?: number };
  };
};

async function fetchUsersBatch(
  userIds: string[],
): Promise<Record<string, { name: string; rating: number | null }>> {
  if (userIds.length === 0) return {};
  const unique = Array.from(new Set(userIds));
  const params = new URLSearchParams();
  for (const id of unique) params.append("users[]", id);
  params.append("reputation", "true");
  params.append("display_info", "true");

  const res = await fetch(`${BASE}/users/0.1/users?${params}`, {
    headers: await authHeaders(),
  });
  if (!res.ok) {
    console.error("fetchUsersBatch failed:", res.status);
    return {};
  }
  const data = (await res.json()) as { result?: { users?: Record<string, FreelancerUser> } };
  const users = data.result?.users ?? {};
  const out: Record<string, { name: string; rating: number | null }> = {};
  for (const [id, u] of Object.entries(users)) {
    out[id] = {
      name: u.public_name ?? u.display_name ?? u.username ?? `User ${id}`,
      rating: u.reputation?.entire_history?.overall ?? null,
    };
  }
  return out;
}

export async function searchProjects(opts: SearchOptions): Promise<RemoteProject[]> {
  if (!isLive()) return [];
  const params = new URLSearchParams();
  if (opts.jobs?.length) params.set("jobs[]", opts.jobs.join(","));
  if (opts.minBudget) params.set("min_avg_price", String(opts.minBudget));
  if (opts.maxBudget) params.set("max_avg_price", String(opts.maxBudget));
  params.set("full_description", "true");
  params.set("job_details", "true");

  const res = await fetch(`${BASE}/projects/0.1/projects/active?${params}`, {
    headers: await authHeaders(),
  });
  if (!res.ok) throw new Error(`searchProjects ${res.status}`);
  const data = (await res.json()) as { result?: { projects?: Array<Record<string, unknown>> } };
  const rawProjects = data.result?.projects ?? [];

  const ownerIds = rawProjects
    .map((p) => String(p.owner_id ?? ""))
    .filter(Boolean);
  const users = await fetchUsersBatch(ownerIds);

  return rawProjects.map((p) => {
    const ownerId = String(p.owner_id ?? "");
    const user = users[ownerId];
    return {
      externalId: String(p.id),
      title: String(p.title ?? ""),
      description: String(p.description ?? ""),
      budgetMin: Number((p.budget as Record<string, number> | undefined)?.minimum ?? 0),
      budgetMax: Number((p.budget as Record<string, number> | undefined)?.maximum ?? 0),
      currency: String((p.currency as Record<string, string> | undefined)?.code ?? "USD"),
      jobs: Array.isArray(p.jobs) ? (p.jobs as Array<{ name: string }>).map((j) => j.name) : [],
      clientName: user?.name ?? `User ${ownerId}`,
      clientRating: user?.rating ?? null,
      postedAt: new Date(Number(p.submitdate) * 1000),
    };
  });
}

function classifyBidError(status: number, body: string, retryAfter: string | null): PlaceBidError {
  if (status === 401) {
    return {
      code: "auth",
      message: "Session expired. Sign out and back in.",
    };
  }
  if (status === 429) {
    return {
      code: "rate_limited",
      message: "Freelancer rate limit hit. Retry shortly.",
      retryAfterSeconds: retryAfter ? Number(retryAfter) : 30,
    };
  }
  if (
    status === 402 ||
    body.toLowerCase().includes("bid_limit") ||
    body.toLowerCase().includes("insufficient") ||
    body.toLowerCase().includes("out of bids")
  ) {
    return {
      code: "insufficient_bids",
      message: "You're out of bids on your Freelancer membership. Upgrade or wait for monthly reset.",
    };
  }
  if (status === 403) {
    return {
      code: "scope",
      message: "OAuth token missing scope to bid. Sign out and back in to re-authorize.",
    };
  }
  if (status === 400) {
    return {
      code: "invalid",
      message: `Freelancer rejected the bid: ${body.slice(0, 200)}`,
    };
  }
  return {
    code: "unknown",
    message: `Freelancer ${status}: ${body.slice(0, 200)}`,
  };
}

export async function placeBid(input: {
  projectExternalId: string;
  amount: number;
  description: string;
  period: number;
}): Promise<PlaceBidResult> {
  if (!isLive()) {
    return { ok: true, externalBidId: `mock_${Date.now()}` };
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(`${BASE}/projects/0.1/bids/`, {
      method: "POST",
      headers: await authHeaders(),
      body: JSON.stringify({
        project_id: input.projectExternalId,
        amount: input.amount,
        description: input.description,
        period: input.period,
      }),
    });

    if (res.ok) {
      const data = (await res.json()) as { result?: { id?: string } };
      return { ok: true, externalBidId: data.result?.id ?? null };
    }

    const body = await res.text().catch(() => "");
    const error = classifyBidError(res.status, body, res.headers.get("retry-after"));

    // Retry once on rate limit (max 5s wait so the UI doesn't hang too long)
    if (error.code === "rate_limited" && attempt === 0) {
      const waitMs = Math.min((error.retryAfterSeconds ?? 5) * 1000, 5000);
      await new Promise((r) => setTimeout(r, waitMs));
      continue;
    }

    return { ok: false, error };
  }

  return {
    ok: false,
    error: { code: "rate_limited", message: "Rate limited after retry. Try again in a minute." },
  };
}

export async function sendMessage(input: { threadExternalId: string; body: string }) {
  if (!isLive()) {
    return { ok: true, externalMessageId: `mock_${Date.now()}` };
  }
  const res = await fetch(
    `${BASE}/messages/0.1/threads/${input.threadExternalId}/messages/`,
    {
      method: "POST",
      headers: await authHeaders(),
      body: JSON.stringify({ message: input.body }),
    },
  );
  if (!res.ok) throw new Error(`sendMessage ${res.status}`);
  const data = (await res.json()) as { result?: { id?: string } };
  return { ok: true, externalMessageId: data.result?.id ?? null };
}
