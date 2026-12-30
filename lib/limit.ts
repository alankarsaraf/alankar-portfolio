import "server-only";
import { headers } from "next/headers";

// Counts tries per visitor in memory. Each server instance keeps its own count, so this slows
// abuse down but doesn't replace a strong password.
const hits = new Map<string, number[]>();

export async function tooMany(what: string, max: number, minutes: number) {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const id = `${what}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(id) ?? []).filter((t) => now - t < minutes * 60_000);
  if (hits.size > 5000) hits.clear();
  hits.set(id, [...recent, now]);
  return recent.length >= max;
}
