import { SignJWT, jwtVerify } from "jose";

const COOKIE_NAME = "review_session";

function getSecret() {
  const password = process.env.REVIEW_PASSWORD;
  if (!password) throw new Error("REVIEW_PASSWORD is not set");
  return new TextEncoder().encode(password);
}

export async function createReviewSessionToken() {
  return new SignJWT({ role: "reviewer" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(getSecret());
}

export async function verifyReviewSessionToken(token: string | undefined) {
  if (!token) return false;
  try {
    await jwtVerify(token, getSecret());
    return true;
  } catch {
    return false;
  }
}

export { COOKIE_NAME };
