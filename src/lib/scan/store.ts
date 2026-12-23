import { kv } from "@/lib/kv";
import type { AiData, GoogleData, Part, Profile, PublicScan, SpeedData } from "./types";

/*
 * Scan storage in Upstash (Vercel Marketplace). Each topic has its own key, so the
 * measurements that run in parallel never overwrite each other. Local development
 * without Upstash falls back to memory in this process.
 *
 * Reports are kept for 180 days. They hold no name or email address: those only
 * go to the lead email and the lead store (src/lib/leads.ts).
 */
const TTL_SECONDS = 180 * 24 * 60 * 60;

type Meta = { id: string; locale: string; domain: string; url: string; createdAt: string; submittedAt?: string };
type Topics = { profile: Profile; google: GoogleData; speed: SpeedData; ai: AiData };
type Stored<T> = { status: "ok"; data: T } | { status: "failed" };

const memory: Map<string, string> =
  ((globalThis as Record<string, unknown>).__abScanMemory as Map<string, string>) ??
  ((globalThis as Record<string, unknown>).__abScanMemory = new Map<string, string>());

const configured = () => Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);

async function write(key: string, value: unknown) {
  const json = JSON.stringify(value);
  if (!configured()) {
    memory.set(key, json);
    return;
  }
  await kv(["SET", key, json, "EX", TTL_SECONDS]);
}

async function readMany(keys: string[]): Promise<Array<string | null>> {
  if (!configured()) return keys.map((k) => memory.get(k) ?? null);
  const result = await kv<Array<string | null>>(["MGET", ...keys]);
  return result ?? keys.map(() => null);
}

const key = (id: string, part: string) => `scan:${id}:${part}`;

export async function createScan(meta: Meta) {
  await write(key(meta.id, "meta"), meta);
}

export async function markSubmitted(id: string, meta: Meta) {
  await write(key(id, "meta"), { ...meta, submittedAt: new Date().toISOString() });
}

export async function saveTopic<K extends keyof Topics>(id: string, topic: K, value: Topics[K] | null) {
  const stored: Stored<Topics[K]> = value ? { status: "ok", data: value } : { status: "failed" };
  await write(key(id, topic), stored);
}

export async function getMeta(id: string): Promise<Meta | null> {
  const [raw] = await readMany([key(id, "meta")]);
  return raw ? (JSON.parse(raw) as Meta) : null;
}

function part<T>(raw: string | null): Part<T> {
  return raw ? (JSON.parse(raw) as Part<T>) : { status: "pending" };
}

/** Scan ids are long random strings; anything else is refused before touching the store. */
export function isScanId(id: string) {
  return /^[A-Za-z0-9_-]{24,64}$/.test(id);
}

export async function getScan(id: string): Promise<PublicScan | null> {
  if (!isScanId(id)) return null;
  const [rawMeta, profile, google, speed, ai] = await readMany(
    ["meta", "profile", "google", "speed", "ai"].map((p) => key(id, p))
  );
  if (!rawMeta) return null;
  const meta = JSON.parse(rawMeta) as Meta;
  const scan: PublicScan = {
    id,
    domain: meta.domain,
    locale: meta.locale,
    createdAt: meta.createdAt,
    submitted: Boolean(meta.submittedAt),
    profile: part<Profile>(profile),
    google: part<GoogleData>(google),
    speed: part<SpeedData>(speed),
    ai: part<AiData>(ai),
    done: false,
  };
  // A topic that is still pending well after submitting has silently died: show it as not measured.
  const stale = meta.submittedAt && Date.now() - Date.parse(meta.submittedAt) > 3 * 60 * 1000;
  if (stale) {
    for (const t of ["google", "speed", "ai"] as const) {
      if (scan[t].status === "pending") scan[t] = { status: "failed" };
    }
  }
  scan.done = scan.submitted && [scan.google, scan.speed, scan.ai].every((p) => p.status !== "pending");
  return scan;
}
