import { signToken, verifyToken } from "./security";

const COOKIE_NAME = "review_session";

export async function createReviewSessionToken() {
  return signToken({ role: "reviewer" }, "reviewer", 60 * 60 * 12);
}

export async function verifyReviewSessionToken(token: string | undefined) {
  return (await verifyToken(token, "reviewer"))?.role === "reviewer";
}

export { COOKIE_NAME };
