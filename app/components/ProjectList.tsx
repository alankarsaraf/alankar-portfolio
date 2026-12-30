"use client";

import Link from "next/link";
import { useState } from "react";
import type { Project } from "../../lib/types";
import Picture from "./Picture";

const kinds = ["All", "Work", "Personal"];

export default function ProjectList({ projects }: { projects: Project[] }) {
  const [kind, setKind] = useState("All");
  const [tag, setTag] = useState("");
  const tags = [...new Set(projects.flatMap((p) => p.tags))].sort((a, b) => a.localeCompare(b));
  const ofKind = (k: string) => projects.filter((p) => k === "All" || p.kind === k);
  const shown = ofKind(kind).filter((p) => !tag || p.tags.includes(tag));

  return (
    <>
      <div className="filters">
        <div className="roles" role="group" aria-label="Type of project">
          {kinds.map((k) => (
            <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)}>{k} ({ofKind(k).length})</button>
          ))}
        </div>
        <label>
          Tool or skill
          <select id="tag" value={tag} onChange={(e) => setTag(e.target.value)}>
            <option value="">Any</option>
            {tags.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
      </div>
      <p role="status">Showing {shown.length} of {projects.length} projects</p>
      {!shown.length && (
        <p>No {kind.toLowerCase()} project uses {tag}. <button type="button" className="textbtn" onClick={() => { setKind("All"); setTag(""); }}>Show all projects</button></p>
      )}
      <div className="grid">
        {shown.map((p) => (
          <article key={p.slug}>
            <Picture p={p} tone={projects.indexOf(p)} />
            <h2><Link href={`/projects/${p.slug}`}>{p.name}</Link></h2>
            <p className="muted">{[p.kind, p.where || p.status].filter(Boolean).join(", ")}</p>
            <p>{p.summary}</p>
            <p className="muted">{p.tags.join(", ")}</p>
          </article>
        ))}
      </div>
    </>
  );
}
