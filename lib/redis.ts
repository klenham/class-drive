import { Redis } from "@upstash/redis";

let client: Redis | null = null;

// Works whether the Redis store was linked via Vercel's "Upstash for
// Redis" marketplace integration (UPSTASH_REDIS_REST_*) or the older,
// now-deprecated Vercel KV product (KV_REST_API_*).
export function getRedis() {
  if (client) return client;

  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

  if (!url || !token) {
    throw new Error(
      "Redis isn't configured. Link a Redis store to this project (Storage tab -> Create Database -> Upstash for Redis)."
    );
  }

  client = new Redis({ url, token });
  return client;
}
