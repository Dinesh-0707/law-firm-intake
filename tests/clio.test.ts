import { test } from "node:test";
import assert from "node:assert/strict";

process.env.SESSION_SECRET = "test-only-secret-".padEnd(48, "x");
process.env.DATABASE_URL = "postgresql://u:p@localhost:5432/none";
process.env.CLIO_CLIENT_ID = "id";
(globalThis as unknown as { prisma: unknown }).prisma = { message: { count: async () => 0 } };
process.env.CLIO_REDIRECT_URI = "https://x.test/api/clio/callback";

test("Clio routes require a reviewer and a matching state", async () => {
  process.env.CLIO_ENABLED = "true";
  const { NextRequest } = await import("next/server");
  const { createReviewSessionToken } = await import("../lib/reviewAuth");
  const authorize = (await import("../app/api/clio/authorize/route")).GET;
  const callback = (await import("../app/api/clio/callback/route")).GET;
  const url = "https://x.test/api/clio/callback?code=c&state=forged";

  const anonymous = await authorize(new NextRequest("https://x.test/api/clio/authorize"));
  assert.match(anonymous.headers.get("location") ?? "", /\/review\/login/);
  assert.equal((await callback(new NextRequest(url))).status, 401);

  const cookie = `review_session=${await createReviewSessionToken()}`;
  const started = await authorize(
    new NextRequest("https://x.test/api/clio/authorize", { headers: { cookie } })
  );
  assert.match(started.headers.get("location") ?? "", /[?&]state=/);
  const forged = await callback(
    new NextRequest(url, { headers: { cookie: `${cookie}; clio_oauth_state=real` } })
  );
  assert.equal(forged.status, 403);
});

test("Clio routes do not exist unless Clio is enabled", async () => {
  delete process.env.CLIO_ENABLED;
  const { NextRequest } = await import("next/server");
  const { GET } = await import("../app/api/clio/authorize/route");
  assert.equal((await GET(new NextRequest("https://x.test/api/clio/authorize"))).status, 404);
});
