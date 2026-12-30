import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Picture, { Flow } from "../../components/Picture";
import Prose from "../../components/Prose";
import Shell from "../../components/Shell";
import { site } from "../../content";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => site.projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = site.projects.find((x) => x.slug === slug);
  return p ? { title: `${p.name}, ${site.me.name}`, description: p.summary } : {};
}

export default async function ProjectPage({ params }: Props) {
  return <ProjectView slug={(await params).slug} />;
}

function ProjectView({ slug }: { slug: string }) {
  const i = site.projects.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = site.projects[i];
  const links = [[p.demo, "Open the demo"], [p.github, "Code on GitHub"], [p.website, "Visit the website"]].filter(([u]) => u);
  const drawn = p.image || p.picture !== "none";

  return (
    <Shell at="/projects">
      <article className="wrap page">
        <p><Link href="/projects">All projects</Link></p>
        <h1>{p.name}</h1>
        <p className="muted meta">{[p.kind, p.where, p.status].filter(Boolean).join(", ")}</p>
        <div className="detail">
          <div>
            <p className="lead">{p.summary}</p>
            {p.result && <p className="result">{p.result}</p>}
            {links.length > 0 && <p className="btns">{links.map(([u, t]) => <a key={t} className="btn" href={u} target="_blank" rel="noreferrer">{t}</a>)}</p>}
            <Prose text={p.details} />
          </div>
          <aside>
            {drawn && <Picture p={p} tone={i} />}
            {p.flow.length > 0 && <><h2>How it works</h2><Flow p={p} /></>}
            {p.tags.length > 0 && <><h2>Tools and skills</h2><p>{p.tags.join(", ")}</p></>}
          </aside>
        </div>
      </article>
    </Shell>
  );
}
