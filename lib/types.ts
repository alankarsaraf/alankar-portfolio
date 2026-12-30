export type Project = {
  slug: string; name: string; kind: "Work" | "Personal"; status: string; where: string;
  summary: string; result: string; tags: string[]; flow: string[]; details: string;
  image: string; demo: string; github: string; website: string;
  picture: "none" | "squares" | "bar" | "flags"; value: number; total: number; caption: string;
  scene: "none" | "Chat and budget" | "Job filter" | "Clinic day" | "Linked documents";
  featured: boolean; draft: boolean;
};
export type Post = {
  slug: string; title: string; date: string; summary: string; tags: string[];
  link: string; image: string; imageAlt: string; body: string; featured: boolean; draft: boolean;
};
export type Ask = {
  tab: string; from: string; raw: string; notes: string[];
  story: string; passes: string; fails: string;
};
export type ProofRow = { need: string; evidence: string; where: string; roles: string[] };
export type Site = {
  me: { name: string; role: string; email: string; linkedin: string; github: string; resume: string; photo: string; photoStyle: string; cards: string[]; place: string; title: string; description: string };
  home: Record<"background" | "headline" | "intro" | "workTitle" | "proofTitle" | "proofText" | "ownTitle" | "ownText" | "jobsTitle" | "jobsText" | "listsTitle" | "contactTitle" | "contactText", string>;
  asks: Ask[];
  projects: Project[];
  posts: Post[];
  proof: ProofRow[];
  jobs: { company: string; role: string; dates: string; points: string[] }[];
  achievements: { title: string; text: string }[];
  testimonials: { quote: string; name: string; role: string; link: string }[];
  lists: { title: string; items: string[] }[];
};
export type Result = { ok: boolean; message: string; version?: string; path?: string };
