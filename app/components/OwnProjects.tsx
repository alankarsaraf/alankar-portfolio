"use client";

import Link from "next/link";
import { useState } from "react";
import type { Project } from "../../lib/types";
import Background from "./Background";
import { Flow } from "./Picture";

/** Personal projects, each with its own moving scene and one pause button for all of them. */
export default function OwnProjects({ projects }: { projects: Project[] }) {
  const [stopped, setStopped] = useState(false);
  return (
    <>
      <div className="own">
        {projects.map((p) => (
          <article key={p.slug} data-scene={p.scene}>
            {p.scene !== "none" && <Background look={p.scene} stopped={stopped} />}
            <div>
              <h3><Link href={`/projects/${p.slug}`}>{p.name}</Link></h3>
              <p className="muted">{p.status}</p>
              <p>{p.summary}</p>
              <Flow p={p} />
              <p className="muted">Built with {p.tags.join(", ")}</p>
            </div>
          </article>
        ))}
      </div>
      <p className="btns">
        <Link className="btn line" href="/projects">See all projects</Link>
        {projects.some((p) => p.scene !== "none") && (
          <button type="button" className="textbtn pausebtn" onClick={() => setStopped(!stopped)}>{stopped ? "Play animations" : "Pause animations"}</button>
        )}
      </p>
    </>
  );
}
