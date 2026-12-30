import "server-only";
import raw from "../content/site.json";
import type { Site } from "../lib/types";

// The words live in content/site.json. Edit them at /admin, or in that file.
const all = raw as unknown as Site;

// Drafts never reach the public pages.
export const site: Site = {
  ...all,
  projects: all.projects.filter((p) => !p.draft),
  posts: all.posts.filter((p) => !p.draft).sort((a, b) => b.date.localeCompare(a.date)),
};
