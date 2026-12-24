import { prisma } from "./prisma";

const CLIO_BASE = "https://app.clio.com";

/** Off in the public demo: OAuth tokens would be stored without extra encryption. */
export const clioEnabled = () => process.env.CLIO_ENABLED === "true";

export function getClioAuthorizeUrl(state: string) {
  const params = new URLSearchParams({
    response_type: "code",
    state,
    client_id: process.env.CLIO_CLIENT_ID ?? "",
    redirect_uri: process.env.CLIO_REDIRECT_URI ?? "",
  });
  return `${CLIO_BASE}/oauth/authorize?${params.toString()}`;
}

export async function exchangeClioCode(code: string) {
  const res = await fetch(`${CLIO_BASE}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: process.env.CLIO_CLIENT_ID ?? "",
      client_secret: process.env.CLIO_CLIENT_SECRET ?? "",
      redirect_uri: process.env.CLIO_REDIRECT_URI ?? "",
      code,
    }),
  });
  if (!res.ok) throw new Error(`Clio token exchange failed: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as {
    access_token: string;
    refresh_token: string;
    expires_in: number;
  };

  await prisma.integration.upsert({
    where: { provider: "clio" },
    create: {
      provider: "clio",
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: new Date(Date.now() + data.expires_in * 1000),
    },
    update: {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: new Date(Date.now() + data.expires_in * 1000),
    },
  });
}

async function refreshClioToken(refreshToken: string) {
  const res = await fetch(`${CLIO_BASE}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      client_id: process.env.CLIO_CLIENT_ID ?? "",
      client_secret: process.env.CLIO_CLIENT_SECRET ?? "",
      refresh_token: refreshToken,
    }),
  });
  if (!res.ok) throw new Error(`Clio token refresh failed: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as {
    access_token: string;
    refresh_token: string;
    expires_in: number;
  };

  return prisma.integration.update({
    where: { provider: "clio" },
    data: {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: new Date(Date.now() + data.expires_in * 1000),
    },
  });
}

async function getValidClioToken() {
  if (!clioEnabled()) return null;
  const integration = await prisma.integration.findUnique({ where: { provider: "clio" } });
  if (!integration) return null;

  if (integration.expiresAt.getTime() - Date.now() < 60_000) {
    const refreshed = await refreshClioToken(integration.refreshToken);
    return refreshed.accessToken;
  }
  return integration.accessToken;
}

export async function isClioConnected() {
  if (!clioEnabled()) return false;
  const integration = await prisma.integration.findUnique({ where: { provider: "clio" } });
  return !!integration;
}

export async function createClioMatter(input: {
  clientName?: string;
  matterType?: string;
  description?: string;
}) {
  const token = await getValidClioToken();
  if (!token) return { connected: false as const };

  const res = await fetch(`${CLIO_BASE}/api/v4/matters.json`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      data: {
        description: input.matterType ?? "New matter",
        client: input.clientName ? { name: input.clientName } : undefined,
      },
    }),
  });

  if (!res.ok) {
    return { connected: true as const, ok: false as const, error: await res.text() };
  }

  const data = (await res.json()) as { data: { id: number } };
  return { connected: true as const, ok: true as const, clioMatterId: String(data.data.id) };
}
