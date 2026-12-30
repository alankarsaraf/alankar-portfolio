import Link from "next/link";
import { ROLES } from "../lib/schema";
import Background from "./components/Background";
import Example from "./components/Example";
import Picture, { Flow } from "./components/Picture";
import Portrait from "./components/Portrait";
import Posts from "./components/Posts";
import Proof from "./components/Proof";
import Refine from "./components/Refine";
import Shell from "./components/Shell";
import { site } from "./content";

export default function Home() {
  const { me, home, asks, projects, posts, proof, jobs, achievements, testimonials, lists } = site;
  const work = projects.filter((p) => p.featured && p.kind === "Work");
  const own = projects.filter((p) => p.featured && p.kind === "Personal");
  const rows = achievements.length ? [{ title: "Achievements", items: achievements.map((a) => [a.title, a.text].filter(Boolean).join(": ")) }, ...lists] : lists;
  const roles = ROLES.filter((r) => proof.some((p) => p.roles.includes(r)));

  return (
    <Shell at="/">
      <section className="hero">
        <Background look={home.background} />
        <div className="wrap">
          <div>
            <h1>{me.name}</h1>
            {me.role && <p className="role">{me.role}</p>}
            <p className="tagline">{home.headline}</p>
            <p className="lead">{home.intro}</p>
            <p className="btns">
              <Link className="btn" href="/contact">Contact me</Link>
              {me.linkedin && <a className="btn line" href={me.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
              {me.resume && <a className="btn line" href={me.resume} download>Download resume</a>}
            </p>
          </div>
          {me.photo ? <Portrait me={me} /> : asks.length > 0 && <Refine asks={asks} title />}
        </div>
      </section>

      {me.photo && asks.length > 0 && <Example asks={asks} />}

      {work.length > 0 && (
        <section className="wrap">
          <h2>{home.workTitle}</h2>
          {work.map((p, i) => (
            <article className="case" key={p.slug}>
              <Picture p={p} tone={i} />
              <div>
                <h3><Link href={`/projects/${p.slug}`}>{p.name}</Link></h3>
                <p className="muted">{p.where}</p>
                <p>{p.summary}</p>
                <p className="result">{p.result}</p>
              </div>
            </article>
          ))}
        </section>
      )}

      {roles.length > 0 && (
        <section className="tint">
          <div className="wrap">
            <h2>{home.proofTitle}</h2>
            <p className="lead">{home.proofText}</p>
            <Proof proof={proof} roles={roles} />
          </div>
        </section>
      )}

      {own.length > 0 && (
        <section className="wrap">
          <h2>{home.ownTitle}</h2>
          <p className="lead">{home.ownText}</p>
          <div className="projects">
            {own.map((p) => (
              <article key={p.slug}>
                <h3><Link href={`/projects/${p.slug}`}>{p.name}</Link></h3>
                <p className="muted">{p.status}</p>
                <p>{p.summary}</p>
                <Flow p={p} />
                <p className="muted">Built with {p.tags.join(", ")}</p>
              </article>
            ))}
          </div>
          <p className="btns"><Link className="btn line" href="/projects">See all projects</Link></p>
        </section>
      )}

      <section className="jobs">
        <div className="wrap">
          <h2>{home.jobsTitle}</h2>
          <p className="lead">{home.jobsText}</p>
          {jobs.map((j, i) => (
            <details key={j.company + j.dates} open={i === 0}>
              <summary>
                <span className="co">{j.company}</span>
                <span>{j.role}</span>
                <span className="when">{j.dates}</span>
              </summary>
              <ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </details>
          ))}
        </div>
      </section>

      {rows.length > 0 && (
        <section className="wrap">
          <h2>{home.listsTitle}</h2>
          {rows.map((l) => (
            <div className="listrow" key={l.title}>
              <h3>{l.title}</h3>
              <ul>{l.items.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="tint">
          <div className="wrap">
            <h2>What people I’ve worked with say</h2>
            <div className="projects">
              {testimonials.map((t) => (
                <figure key={t.name}>
                  <blockquote>{t.quote}</blockquote>
                  <figcaption>{t.link ? <a href={t.link} target="_blank" rel="noreferrer">{t.name}</a> : t.name}{t.role && `, ${t.role}`}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {posts.length > 0 && (
        <section className="wrap">
          <h2>Recent posts</h2>
          <Posts posts={posts.slice(0, 2)} />
          <p className="btns"><Link className="btn line" href="/blog">See all posts</Link></p>
        </section>
      )}

      <section className="contact">
        <Background look={home.background} />
        <div className="wrap">
          <h2>{home.contactTitle}</h2>
          <p className="lead">{home.contactText}</p>
          <p className="btns"><Link className="btn" href="/contact">Contact me</Link></p>
        </div>
      </section>
    </Shell>
  );
}
