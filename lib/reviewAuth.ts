import { passwordVersion, signToken, verifyToken } from "./security";

const COOKIE_NAME = "review_session";

export async function createReviewSessionToken() {
  const pv = passwordVersion(process.env.REVIEW_PASSWORD);
  return signToken({ role: "reviewer", pv }, "reviewer", 60 * 60 * 12);
}

export async function verifyReviewSessionToken(token: string | undefined) {
  const payload = await verifyToken(token, "reviewer");
  return payload?.role === "reviewer" && payload.pv === passwordVersion(process.env.REVIEW_PASSWORD);
}

export { COOKIE_NAME };
