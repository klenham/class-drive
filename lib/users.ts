import { randomBytes, scrypt, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { getRedis } from "./redis";
import { slugifyName } from "./slug";

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;

type StoredUser = {
  name: string;
  passwordHash: string; // `${salt}:${hash}`, both hex
};

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scryptAsync(password, salt, KEY_LENGTH)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

async function verifyPassword(password: string, stored: string) {
  const [salt, hashHex] = stored.split(":");
  if (!salt || !hashHex) return false;
  const derived = (await scryptAsync(password, salt, KEY_LENGTH)) as Buffer;
  const storedBuf = Buffer.from(hashHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return timingSafeEqual(derived, storedBuf);
}

function userKey(slug: string) {
  return `user:${slug}`;
}

export async function findUser(name: string) {
  return getRedis().get<StoredUser>(userKey(slugifyName(name)));
}

export async function createUser(name: string, password: string) {
  const slug = slugifyName(name);
  const passwordHash = await hashPassword(password);
  const user: StoredUser = { name, passwordHash };
  // NX: only set if the key doesn't already exist, closing the race
  // between two people signing up with the same name at once.
  const created = await getRedis().set(userKey(slug), user, { nx: true });
  return created ? user : null;
}

export async function verifyUserPassword(name: string, password: string) {
  const user = await findUser(name);
  if (!user) return false;
  return verifyPassword(password, user.passwordHash);
}
