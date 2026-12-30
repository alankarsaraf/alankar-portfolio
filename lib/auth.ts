import "server-only";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "admin_session";
const DAYS = 7;

/** Why the admin can't be used yet, or "" when it's ready. */
export function setupProblem() {
  const p = process.env.ADMIN_PASSWORD ?? "";
  if (!p) return "Set ADMIN_PASSWORD first. Locally it goes in .env.local, online in your host’s environment variables.";
  if (p.length < 12) return "ADMIN_PASSWORD is too short. Use at least 12 characters.";
  return "";
}

// The key comes from the password, so changing the password signs every device out.
let cached: { p: string; key: Buffer } | undefined;
function key() {
  const p = process.env.ADMIN_PASSWORD ?? "";
  if (cached?.p !== p) cached = { p, key: scryptSync(p, "portfolio-admin", 32) };
  return cached!.key;
}
const sign = (s: string) => createHmac("sha256", key()).update(s).digest();
const same = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);

export async function isAdmin() {
  if (setupProblem()) return false;
  const [until, sig] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!until || !sig || !(Number(until) > Date.now())) return false;
  return same(Buffer.from(sig, "hex"), sign(until));
}

export async function startSession(password: string) {
  if (setupProblem() || !same(sign(password), sign(process.env.ADMIN_PASSWORD!))) return false;
  const until = String(Date.now() + DAYS * 864e5);
  (await cookies()).set(COOKIE, `${until}.${sign(until).toString("hex")}`, {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: DAYS * 86400,
  });
  return true;
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}
