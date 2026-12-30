import type { Metadata } from "next";
import Posts from "../components/Posts";
import Shell from "../components/Shell";
import { site } from "../content";

export const metadata: Metadata = { title: `Blog by ${site.me.name}` };

export default function Blog() {
  const { posts, me } = site;
  const top = posts.filter((p) => p.featured);
  const rest = posts.filter((p) => !p.featured);
  return (
    <Shell at="/blog">
      <section className="wrap page">
        <h1>Blog</h1>
        <p className="lead">Notes on business analysis, AI features and what I learn building my own tools.</p>
        {top.length > 0 && <><h2>Featured</h2><Posts posts={top} /></>}
        {rest.length > 0 && <>{top.length > 0 && <h2>More posts</h2>}<Posts posts={rest} /></>}
        {!posts.length && (
          <p className="none">No posts yet. Until the first one is up, you can find me on <a href={me.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>.</p>
        )}
      </section>
    </Shell>
  );
}
