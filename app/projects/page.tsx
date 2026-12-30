import type { Metadata } from "next";
import ProjectList from "../components/ProjectList";
import Shell from "../components/Shell";
import { site } from "../content";

export const metadata: Metadata = { title: `Projects by ${site.me.name}` };

export default function Projects() {
  return (
    <Shell at="/projects">
      <section className="wrap page">
        <h1>Projects</h1>
        <p className="lead">What I’ve worked on in my job, and what I build on my own time. Client work isn’t public, so those pages explain my part instead of linking to a demo.</p>
        <ProjectList projects={site.projects} />
      </section>
    </Shell>
  );
}
