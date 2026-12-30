"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { endSession, isAdmin, startSession } from "../../lib/auth";
import { tooMany } from "../../lib/limit";
import { cleanSite, slugify } from "../../lib/schema";
import { storeProblem, writeSite, writeUpload } from "../../lib/store";
import type { Result } from "../../lib/types";

const fail = (e: unknown): Result => ({ ok: false, message: e instanceof Error ? e.message : "Something went wrong. Try again." });
const signedOut: Result = { ok: false, message: "You’ve been signed out. Sign in again in a new tab, then save here." };

export async function signIn(_: string, form: FormData): Promise<string> {
  if (await tooMany("signin", 5, 15)) return "Too many tries. Wait 15 minutes.";
  if (!(await startSession(String(form.get("password") ?? "")))) return "That password isn’t right.";
  redirect("/admin");
}

export async function signOut() {
  await endSession();
  redirect("/admin");
}

export async function save(data: unknown, version: string): Promise<Result> {
  if (!(await isAdmin())) return signedOut;
  const problem = storeProblem();
  if (problem) return { ok: false, message: problem };
  try {
    const next = await writeSite(cleanSite(data), String(version));
    return {
      ok: true, version: next,
      message: process.env.NODE_ENV === "development" ? "Saved on this computer." : "Saved. The live site updates once your host finishes rebuilding.",
    };
  } catch (e) {
    return fail(e);
  }
}

const kinds: [string, (b: Buffer) => boolean][] = [
  ["pdf", (b) => b.subarray(0, 5).toString() === "%PDF-"],
  ["png", (b) => b.subarray(0, 4).toString("hex") === "89504e47"],
  ["jpg", (b) => b.subarray(0, 3).toString("hex") === "ffd8ff"],
  ["webp", (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP"],
];

export async function upload(form: FormData): Promise<Result> {
  if (!(await isAdmin())) return signedOut;
  const problem = storeProblem();
  if (problem) return { ok: false, message: problem };
  try {
    const file = form.get("file");
    if (!(file instanceof File) || !file.size) throw new Error("Choose a file first.");
    if (file.size > 3_000_000) throw new Error("That file is over 3 MB. Use a smaller one.");
    const bytes = Buffer.from(await file.arrayBuffer());
    const kind = kinds.find(([, test]) => test(bytes))?.[0];
    if (!kind || (kind === "pdf") !== (form.get("want") === "pdf"))
      throw new Error(form.get("want") === "pdf" ? "Choose a PDF file." : "Choose a PNG, JPG or WebP image.");
    const base = slugify(file.name.replace(/\.[^.]*$/, "")) || "file";
    const path = await writeUpload(`${base}-${randomBytes(3).toString("hex")}.${kind}`, bytes);
    return { ok: true, path, message: "Uploaded. Save to use it." };
  } catch (e) {
    return fail(e);
  }
}
