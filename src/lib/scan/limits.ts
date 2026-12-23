import { createHash } from "node:crypto";
import { kv } from "@/lib/kv";

/*
 * Scan limits, shared across all server instances through Upstash. When the store
 * is not configured (local development) they fall back to memory in this process.
 * No raw IP addresses are stored, only a salted hash that expires within two days.
 */
const DAILY_LIMIT = Number(process.env.SCAN_DAILY_LIMIT_PER_VISITOR) || 5;
const MONTHLY_CAP = Number(process.env.SCAN_MONTHLY_CAP) || 300;
const memory = new Map<string, { count: number; until: number }>();

export function clientIp(headers: Headers) {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "unknown";
}

export function visitorKey(ip: string) {
  return createHash("sha256").update(`${process.env.SCAN_HASH_SALT || "askbodhi"}:${ip}`).digest("hex").slice(0, 32);
}

/** Counts one hit in a window. Returns the new count, or null when nothing could be counted. */
async function count(name: string, windowSeconds: number): Promise<number> {
  const stored = await kv<number>(["INCR", name]);
  if (stored !== null) {
    if (stored === 1) await kv(["EXPIRE", name, windowSeconds]);
    return stored;
  }
  const now = Date.now();
  const entry = memory.get(name);
  if (!entry || entry.until < now) {
    memory.set(name, { count: 1, until: now + windowSeconds * 1000 });
    return 1;
  }
  entry.count += 1;
  return entry.count;
}

/** Old scan: one per visitor per 5 minutes, and the daily limit. */
export async function allowLegacyScan(ip: string): Promise<boolean> {
  const id = visitorKey(ip);
  if ((await count(`scan:recent:${id}`, 5 * 60)) > 1) return false;
  const day = new Date().toISOString().slice(0, 10);
  return (await count(`scan:day:${day}:${id}`, 2 * 24 * 60 * 60)) <= DAILY_LIMIT;
}

/**
 * One-screen scan, free part (reading the homepage, mobile speed). It starts while the
 * visitor types, so a few corrections must be possible: 8 starts per 10 minutes.
 */
export async function allowScanStart(ip: string): Promise<boolean> {
  return (await count(`scan:start:${visitorKey(ip)}`, 10 * 60)) <= 8;
}

/** One-screen scan, paid part (Ahrefs, AI questions): the daily limit per visitor. */
export async function allowScanSubmit(ip: string): Promise<boolean> {
  const day = new Date().toISOString().slice(0, 10);
  return (await count(`scan:day:${day}:${visitorKey(ip)}`, 2 * 24 * 60 * 60)) <= DAILY_LIMIT;
}

/** Counts one paid scan against the monthly cap. Returns false when the cap is reached. */
export async function takeBudget(): Promise<boolean> {
  const month = new Date().toISOString().slice(0, 7);
  return (await count(`scan:month:${month}`, 40 * 24 * 60 * 60)) <= MONTHLY_CAP;
}
