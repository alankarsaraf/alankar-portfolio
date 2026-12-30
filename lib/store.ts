import "server-only";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

// Where content is kept:
// - on your computer (npm run dev): the files in this folder
// - online: your GitHub repo. Each save is a commit, and your host rebuilds the site from it.

const FILE = "content/site.json";
const local = () => process.env.NODE_ENV === "development";
const full = (p: string) => path.join(/* turbopackIgnore: true */ process.cwd(), p);

export function storeProblem() {
  if (local() || (process.env.GITHUB_TOKEN && process.env.GITHUB_REPO)) return "";
  return "Saving is off. Set GITHUB_TOKEN and GITHUB_REPO in your host’s environment variables.";
}

async function github(p: string, init?: RequestInit) {
  return fetch(`https://api.github.com/repos/${process.env.GITHUB_REPO}/contents/${p}`, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
}
const branch = () => process.env.GITHUB_BRANCH || "main";

function explain(status: number) {
  if (status === 401) return "GitHub rejected the token. It may have expired: create a new one and update GITHUB_TOKEN.";
  if (status === 403 || status === 404) return "GitHub can’t find the repo or file, or the token can’t write to it. Check GITHUB_REPO, GITHUB_BRANCH and the token’s Contents permission.";
  if (status === 409 || status === 422) return "The content changed since you opened this page. Copy your edit, reload, and make it again.";
  return `GitHub answered with an error (${status}). Try again in a minute.`;
}

/** version changes whenever the content does, so two open tabs can't overwrite each other. */
export async function readSite(): Promise<{ data: unknown; version: string }> {
  if (local()) {
    const text = await readFile(full(FILE), "utf8");
    return { data: JSON.parse(text), version: createHash("sha256").update(text).digest("hex") };
  }
  const r = await github(`${FILE}?ref=${encodeURIComponent(branch())}`);
  if (!r.ok) throw new Error(explain(r.status));
  const j = await r.json();
  return { data: JSON.parse(Buffer.from(j.content, "base64").toString("utf8")), version: j.sha };
}

export async function writeSite(data: unknown, version: string): Promise<string> {
  const text = JSON.stringify(data, null, 2) + "\n";
  if (local()) {
    if ((await readSite()).version !== version) throw new Error(explain(409));
    await writeFile(full(FILE), text);
    return createHash("sha256").update(text).digest("hex");
  }
  const r = await github(FILE, {
    method: "PUT",
    body: JSON.stringify({ message: "Update site content from admin", content: Buffer.from(text).toString("base64"), sha: version, branch: branch() }),
  });
  if (!r.ok) throw new Error(explain(r.status));
  return (await r.json()).content.sha;
}

export async function writeUpload(name: string, bytes: Buffer): Promise<string> {
  const p = `public/uploads/${name}`;
  if (local()) {
    await mkdir(full("public/uploads"), { recursive: true });
    await writeFile(full(p), bytes);
  } else {
    const r = await github(p, {
      method: "PUT",
      body: JSON.stringify({ message: `Upload ${name} from admin`, content: bytes.toString("base64"), branch: branch() }),
    });
    if (!r.ok) throw new Error(explain(r.status));
  }
  return `/uploads/${name}`;
}
