import { Redis } from "@upstash/redis";
import { createHash, timingSafeEqual } from "crypto";

export const EXPIRY_DAYS = [1, 3, 7] as const;
export const MAX_FILE_BYTES = 500 * 1024 * 1024; // 500 MB
export const MAX_TEXT_BYTES = 512 * 1024; // 512 KB
const SLUG_RE = /^[a-z0-9-]{3,50}$/;
const RESERVED = new Set(["api", "_next", "favicon.ico", "robots.txt"]);

export type Share =
  | { type: "text"; text: string; createdAt: number; expiresAt: number }
  | {
      type: "file";
      url: string;
      downloadUrl: string;
      fileName: string;
      size: number;
      createdAt: number;
      expiresAt: number;
    };

let client: Redis | null = null;
function redis() {
  // Reads UPSTASH_REDIS_REST_* or KV_REST_API_* (what the Vercel integration sets)
  client ??= Redis.fromEnv();
  return client;
}

const key = (slug: string) => `share:${slug}`;

export function passwordRequired(): boolean {
  return !!process.env.UPLOAD_PASSWORD;
}

/** Always passes when UPLOAD_PASSWORD is not set (password is optional). */
export function checkPassword(input: unknown): boolean {
  const expected = process.env.UPLOAD_PASSWORD;
  if (!expected) return true;
  if (typeof input !== "string") return false;
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export function isValidDays(days: unknown): days is (typeof EXPIRY_DAYS)[number] {
  return EXPIRY_DAYS.includes(days as never);
}

export function slugError(slug: string): string | null {
  if (!SLUG_RE.test(slug)) return "Use 3–50 characters: lowercase letters, numbers, hyphens.";
  if (RESERVED.has(slug)) return "That name is reserved.";
  return null;
}

export function randomSlug(): string {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789"; // no look-alikes
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

export async function getShare(slug: string): Promise<Share | null> {
  if (slugError(slug)) return null;
  return redis().get<Share>(key(slug));
}

export async function slugTaken(slug: string): Promise<boolean> {
  return (await redis().exists(key(slug))) === 1;
}

/** Saves only if the slug is free. Returns false if it was taken. */
export async function saveShare(slug: string, share: Share, days: number): Promise<boolean> {
  const res = await redis().set(key(slug), share, { ex: days * 86400, nx: true });
  return res === "OK";
}
