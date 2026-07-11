import { SignJWT, jwtVerify } from "jose";
export { slugifyName } from "./slug";

const COOKIE_NAME = "class_drive_session";
const SESSION_LENGTH = "30d";

function getSecretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET environment variable is not set.");
  }
  return new TextEncoder().encode(secret);
}

export type SessionPayload = {
  name: string;
};

export async function createSessionToken(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(SESSION_LENGTH)
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (typeof payload.name !== "string") return null;
    return { name: payload.name };
  } catch {
    return null;
  }
}

export { COOKIE_NAME };
