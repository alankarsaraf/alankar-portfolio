// One description of the content, used twice: to draw the admin forms and to check every save.

export type Field = {
  key: string;
  label: string;
  type: "text" | "area" | "url" | "number" | "date" | "bool" | "select" | "lines" | "checks" | "image" | "pdf" | "items" | "group";
  help?: string;
  required?: boolean;
  options?: string[];
  fields?: Field[]; // for items and group
  one?: string; // name of a single item, e.g. "project"
};

export const ROLES = ["Senior Business Analyst", "Product Owner", "Product Manager"];

const T = (key: string, label: string, help?: string): Field => ({ key, label, type: "text", help });
const A = (key: string, label: string, help?: string): Field => ({ key, label, type: "area", help });
const U = (key: string, label: string, help?: string): Field => ({ key, label, type: "url", help });
const L = (key: string, label: string, help = "One per line"): Field => ({ key, label, type: "lines", help });
const B = (key: string, label: string): Field => ({ key, label, type: "bool" });
const must = (f: Field): Field => ({ ...f, required: true });

const format = "Leave a blank line between paragraphs. Start a line with ## for a heading or - for a bullet. Links: [text](https://...)";

export const schema: Field[] = [
  {
    key: "projects", label: "Projects", type: "items", one: "project", fields: [
      must(T("name", "Name")),
      { key: "kind", label: "Type", type: "select", options: ["Work", "Personal"] },
      T("status", "Status", "For example: Live, In progress"),
      T("where", "Company or platform", "Work projects only"),
      must(A("summary", "Short description")),
      A("result", "Result"),
      L("tags", "Tools and skills", "One per line. Visitors can filter by these."),
      L("flow", "Steps in the flow diagram", "One per line, up to 4. Leave empty for no diagram."),
      A("details", "Details page", format),
      { key: "image", label: "Screenshot", type: "image", help: "Shown in place of the drawn picture" },
      { key: "picture", label: "Drawn picture", type: "select", options: ["none", "squares", "bar", "flags"], help: "squares: value out of total. bar: percent of effort cut. flags: a count." },
      { key: "value", label: "Picture value", type: "number" },
      { key: "total", label: "Picture total", type: "number", help: "Used by squares" },
      T("caption", "Picture caption"),
      { key: "scene", label: "Moving scene", type: "select", options: ["none", "Chat and budget", "Job filter", "Clinic day", "Linked documents"], help: "Personal projects on the home page" },
      U("demo", "Demo link"), U("github", "GitHub link"), U("website", "Website link"),
      B("featured", "Show on the home page"),
      B("draft", "Draft, hidden from visitors"),
      T("slug", "Page address", "Filled in from the name if left empty. Changing it breaks old links."),
    ],
  },
  {
    key: "posts", label: "Blog", type: "items", one: "post", fields: [
      must(T("title", "Title")),
      must({ key: "date", label: "Date", type: "date" }),
      must(A("summary", "Summary")),
      L("tags", "Tags"),
      U("link", "Medium or LinkedIn link", "Fill this in if the post lives elsewhere. Otherwise write it below."),
      { key: "image", label: "Picture", type: "image", help: "Shown beside the post. Only use pictures you made or may share." },
      T("imageAlt", "Picture description", "Read out to people who can’t see it"),
      A("body", "Post", format),
      B("featured", "Feature at the top of the blog"),
      B("draft", "Draft, hidden from visitors"),
      T("slug", "Page address", "Filled in from the title if left empty"),
    ],
  },
  {
    key: "me", label: "Profile", type: "group", fields: [
      must(T("name", "Name", "The largest text on the home page")), T("role", "Job title", "Shown under your name"), must(T("email", "Email")), T("place", "Location"),
      U("linkedin", "LinkedIn"), U("github", "GitHub"),
      { key: "photo", label: "Photo", type: "image", help: "Shown large beside your headline, and small on the contact page. Best: waist up, facing the camera, taller than wide." },
      { key: "photoStyle", label: "Photo style", type: "select", options: ["Framed", "Cut-out"], help: "Choose Cut-out only if the photo’s background is removed (transparent PNG or WebP)." },
      L("cards", "Notes around the photo", "One short fact per line, up to 3"),
      { key: "resume", label: "Resume PDF", type: "pdf", help: "Adds a download button. Anyone can open it, so check it for your phone number first." },
      must(T("title", "Browser tab title")), A("description", "Description for Google and link previews"),
    ],
  },
  {
    key: "home", label: "Home page text", type: "group", fields: [
      { key: "background", label: "Moving background", type: "select", options: ["Sprint board", "Neat rows", "Untangle", "Process map", "Soft colour"] },
      must(T("headline", "Tagline under your name")), must(A("intro", "Intro")),
      must(T("workTitle", "Work heading")),
      must(T("proofTitle", "Proof table heading")), A("proofText", "Proof table intro"),
      must(T("ownTitle", "Personal projects heading")), A("ownText", "Personal projects intro"),
      must(T("jobsTitle", "Experience heading")), A("jobsText", "Experience intro"),
      must(T("listsTitle", "Certificates and skills heading")),
      must(T("contactTitle", "Contact heading")), A("contactText", "Contact intro"),
    ],
  },
  {
    key: "asks", label: "How I work examples", type: "items", one: "example", fields: [
      must(T("tab", "What the example is about", "Shown after \"Example:\"")), T("from", "Who is asking"), must(A("raw", "Step 1: the vague request")),
      L("notes", "Step 2: my questions"),
      A("story", "Step 3: user story"), A("passes", "It works when"), A("fails", "If something goes wrong"),
    ],
  },
  {
    key: "proof", label: "Proof table", type: "items", one: "row", fields: [
      must(T("need", "You need someone who can")), must(A("evidence", "Evidence")), T("where", "Where"),
      { key: "roles", label: "Show for", type: "checks", options: ROLES },
    ],
  },
  {
    key: "jobs", label: "Experience", type: "items", one: "job", fields: [
      must(T("company", "Company")), T("role", "Role"), T("dates", "Dates"), L("points", "Points"),
    ],
  },
  {
    key: "lists", label: "Certificates and skills", type: "items", one: "list", fields: [must(T("title", "Heading")), L("items", "Items")],
  },
  {
    key: "achievements", label: "Achievements", type: "items", one: "achievement", fields: [must(T("title", "Title")), A("text", "Description")],
  },
  {
    key: "testimonials", label: "Testimonials", type: "items", one: "testimonial", fields: [
      must(A("quote", "Quote", "Only use words the person agreed to share")), must(T("name", "Name")), T("role", "Role and company"), U("link", "LinkedIn link"),
    ],
  },
];

export function blank(f: Field): unknown {
  if (f.type === "items" || f.type === "lines" || f.type === "checks") return [];
  if (f.type === "group") return Object.fromEntries(f.fields!.map((x) => [x.key, blank(x)]));
  if (f.type === "bool") return false;
  if (f.type === "number") return 0;
  if (f.type === "select") return f.options![0];
  return "";
}

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

type Obj = Record<string, unknown>;

function check(f: Field, v: unknown, at: string): unknown {
  const bad = (why: string): never => { throw new Error(`${at}: ${why}`); };
  switch (f.type) {
    case "group": return object(f.fields!, v, at);
    case "items": {
      if (!Array.isArray(v) || v.length > 200) return bad("expected a list of up to 200 items");
      const list = v.map((x, i) => object(f.fields!, x, `${f.label}, ${f.one} ${i + 1}`)) as Obj[];
      if (f.fields!.some((x) => x.key === "slug")) {
        const seen = new Set<string>();
        for (const x of list) {
          x.slug = slugify(String(x.slug || x.name || x.title));
          if (!x.slug) bad("a page address needs letters or numbers");
          if (seen.has(x.slug as string)) bad(`two items share the page address "${x.slug}"`);
          seen.add(x.slug as string);
        }
      }
      return list;
    }
    case "bool": return v === true;
    case "number": {
      const n = Math.round(Number(v));
      return n >= 0 && n <= 100 ? n : bad("use a number from 0 to 100");
    }
    case "select": return f.options!.includes(v as string) ? v : bad("pick one of the options");
    case "checks": return Array.isArray(v) ? f.options!.filter((o) => v.includes(o)) : bad("expected a list");
    case "lines":
      if (!Array.isArray(v) || v.some((x) => typeof x !== "string" || x.length > 2000)) return bad("expected lines of text");
      return v.map((x) => x.trim()).filter(Boolean);
  }
  if (typeof v !== "string" || v.length > 60000) return bad("expected text");
  const s = v.trim();
  if (f.required && !s) bad("can’t be empty");
  if (s && f.type === "url" && !/^https?:\/\/[^\s]+$/i.test(s)) bad("links must start with https://");
  if (s && (f.type === "image" || f.type === "pdf") && !/^\/[\w./-]+$/.test(s)) bad("upload the file again");
  if (s && f.type === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(s)) bad("pick a date");
  return s;
}

function object(fields: Field[], v: unknown, at: string): Obj {
  if (!v || typeof v !== "object" || Array.isArray(v)) throw new Error(`${at}: something is missing`);
  return Object.fromEntries(fields.map((f) => [f.key, check(f, (v as Obj)[f.key] ?? blank(f), `${at}, ${f.label}`)]));
}

/** Returns a clean copy, or throws an Error that says what to fix. */
export function cleanSite(v: unknown): Obj {
  if (!v || typeof v !== "object") throw new Error("Nothing to save.");
  return Object.fromEntries(schema.map((f) => [f.key, check(f, (v as Obj)[f.key] ?? blank(f), f.label)]));
}
