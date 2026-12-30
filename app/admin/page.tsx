import type { Metadata } from "next";
import { isAdmin, setupProblem } from "../../lib/auth";
import { readSite, storeProblem } from "../../lib/store";
import Editor from "./Editor";
import SignIn from "./SignIn";
import "./admin.css";

export const metadata: Metadata = { title: "Site admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Admin() {
  const problem = setupProblem();
  if (problem) return <main className="gate"><h1>Admin isn’t set up yet</h1><p>{problem}</p></main>;
  if (!(await isAdmin())) return <SignIn />;

  const off = storeProblem();
  if (off) return <main className="gate"><h1>Can’t save yet</h1><p>{off}</p></main>;
  let loaded;
  try {
    loaded = await readSite();
  } catch (e) {
    return <main className="gate"><h1>Can’t load the content</h1><p>{e instanceof Error ? e.message : "Try again."}</p></main>;
  }
  return <Editor data={loaded.data as Record<string, unknown>} version={loaded.version} />;
}
